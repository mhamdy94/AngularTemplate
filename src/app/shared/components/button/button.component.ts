import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgClass, NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RouterCommands } from '../../models/value-types.model';

import { ButtonColor, ButtonSize, ButtonVariant } from './button.model';
export type { ButtonColor, ButtonSize, ButtonVariant } from './button.model';

@Component({
  selector: 'app-button',
  standalone: true,
  imports: [NgClass, NgTemplateOutlet, RouterLink],
  templateUrl: './button.component.html',
  styleUrls: ['./button.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ButtonComponent {
  readonly variant = input<ButtonVariant>('solid');
  readonly color = input<ButtonColor>('primary');
  readonly size = input<ButtonSize>('md');
  readonly fullWidth = input(false);
  readonly disabled = input(false);
  readonly loading = input(false);
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  readonly routerLink = input<string | RouterCommands | undefined>(undefined);
  readonly href = input<string | undefined>(undefined);
  readonly target = input<string | undefined>(undefined);
  readonly rel = input<string | undefined>(undefined);

  readonly class = input('');
  readonly ariaLabel = input<string | undefined>(undefined, { alias: 'ariaLabel' });
  readonly unstyled = input(false);

  readonly isLinkMode = computed(() => Boolean(this.routerLink()) || Boolean(this.href()));
  readonly isDisabledComputed = computed(() => this.disabled() || this.loading());
  readonly ariaDisabled = computed(() => (this.isDisabledComputed() ? 'true' : null));
  readonly ariaBusy = computed(() => (this.loading() ? 'true' : null));

  readonly hostClasses = computed<string | string[]>(() => {
    if (this.unstyled()) {
      return this.class();
    }

    const classes: string[] = [
      'app-btn',
      `app-btn--variant-${this.variant()}`,
      `app-btn--color-${this.color()}`,
      `app-btn--size-${this.size()}`,
    ];

    if (this.fullWidth()) {
      classes.push('app-btn--full-width');
    }

    if (this.isDisabledComputed()) {
      classes.push('app-btn--disabled');
    }

    if (this.loading()) {
      classes.push('app-btn--loading');
    }

    if (this.class()) {
      classes.push(this.class());
    }

    return classes;
  });

  handleDisabledClick(event: MouseEvent): void {
    if (!this.isDisabledComputed()) return;
    event.preventDefault();
    event.stopPropagation();
  }
}
