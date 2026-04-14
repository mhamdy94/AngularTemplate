import {
  ViewContainerRef,
  Directive,
  TemplateRef,
  Input,
  inject,
  signal,
  effect,
} from '@angular/core';
import { AuthService } from '../../core/services/auth.service';
import { AnyValue } from '../models/value-types.model';
import { User } from '../models/user.model';
@Directive({
  selector: '[appIfRole]',
  standalone: true,
})
export class IfRoleDirective {
  private readonly viewContainer: ViewContainerRef = inject(ViewContainerRef);
  private readonly templateRef: TemplateRef<object> = inject(TemplateRef<object>);
  private readonly auth: AuthService = inject(AuthService);
  private readonly requiredRoles = signal<string[]>([]);
  private hasView = false;

  private static readonly emptyRoles: string[] = [];

  constructor() {
    effect(() => {
      const user: User | null = this.auth.user();
      const roles: string[] = this.requiredRoles();
      const userRoles: string[] = IfRoleDirective.getRoles(user);
      const canShow: boolean =
        roles.length === 0 ? !!user : userRoles.some((role: string) => roles.includes(role));

      if (canShow && !this.hasView) {
        this.viewContainer.createEmbeddedView(this.templateRef);
        this.hasView = true;
      } else if (!canShow && this.hasView) {
        this.viewContainer.clear();
        this.hasView = false;
      }
    });
  }

  @Input('appIfRole')
  set role(value: string | string[] | null | undefined) {
    const normalized: string[] = Array.isArray(value) ? value : value ? [value] : [];
    this.requiredRoles.set(normalized);
  }

  private static getRoles(user: object | null | undefined): string[] {
    if (!user) return IfRoleDirective.emptyRoles;

    const maybe: { roles?: AnyValue } = user as { roles?: AnyValue };
    const rolesValue: AnyValue = maybe.roles;

    const roles: AnyValue[] = Array.isArray(rolesValue) ? (rolesValue as AnyValue[]) : [];
    return roles.filter((r: AnyValue): r is string => typeof r === 'string');
  }
}
