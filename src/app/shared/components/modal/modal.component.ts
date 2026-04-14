import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  HostListener,
  Output,
  Signal,
  computed,
  inject,
  input,
  isSignal,
} from '@angular/core';
import { CommonModule, NgClass } from '@angular/common';

import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { _, TranslateService } from '@ngx-translate/core';
import { ModalOptions } from './modal.model';

export type { ModalOptions } from './modal.model';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule, NgClass, ButtonComponent, IconComponent],
  templateUrl: './modal.component.html',
  styleUrls: ['./modal.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ModalComponent {
  private static idSequence = 0;
  readonly t: TranslateService = inject(TranslateService);
  readonly modalId = `app-modal-${++ModalComponent.idSequence}`;
  private readonly defaultCloseAriaLabel = toSignal(this.t.stream(_('shared.modal.closeLabel')));

  readonly open = input(false);
  readonly options = input<ModalOptions>({});
  @Output() readonly openChange = new EventEmitter<boolean>();
  @Output() readonly closed = new EventEmitter<void>();
  @Output() readonly primary = new EventEmitter<void>();
  @Output() readonly secondary = new EventEmitter<void>();

  readonly title = computed(() => this.options().title);
  readonly description = computed(() => this.options().description);
  readonly size = computed(() => this.options().size ?? 'md');
  readonly heroIcon = computed(() => this.options().heroIcon);
  readonly heroTone = computed(() => this.options().heroTone ?? 'brand');
  readonly hideCloseButton = computed(() => this.options().hideCloseButton ?? false);
  readonly closeOnBackdrop = computed(() => this.options().closeOnBackdrop ?? true);
  readonly closeOnEsc = computed(() => this.options().closeOnEsc ?? true);
  readonly closeAriaLabel = computed(
    () => this.options().closeAriaLabel ?? this.defaultCloseAriaLabel,
  );

  /** Default primary action label. */
  readonly primaryLabel = computed(() => this.options().primaryLabel);
  readonly primaryVariant = computed(() => this.options().primaryVariant ?? 'solid');
  readonly primaryColor = computed(() => this.options().primaryColor ?? 'danger');
  readonly primarySize = computed(() => this.options().primarySize ?? 'md');
  readonly primaryDisabled = computed(() => this.options().primaryDisabled ?? false);

  /** Default secondary action label. */
  readonly secondaryLabel = computed(() => this.options().secondaryLabel);
  readonly secondaryVariant = computed(() => this.options().secondaryVariant ?? 'outline');
  readonly secondaryColor = computed(() => this.options().secondaryColor ?? 'neutral');
  readonly secondarySize = computed(() => this.options().secondarySize ?? 'md');
  readonly secondaryDisabled = computed(() => this.options().secondaryDisabled ?? false);

  /** Accessible labeling attributes. */
  readonly ariaLabel = computed(() => this.options().ariaLabel);
  readonly ariaLabelledby = computed(() => this.options().ariaLabelledby);
  readonly ariaDescribedby = computed(() => this.options().ariaDescribedby);

  readonly dialogSizeClass = computed(() => `app-modal__dialog--${this.size()}`);
  readonly heroToneClass = computed(() => `app-modal__hero--${this.heroTone()}`);
  readonly hasTitle = computed(() => Boolean(this.title()?.trim()));
  readonly hasDescription = computed(() => Boolean(this.description()?.trim()));
  readonly titleId = computed(() => (this.hasTitle() ? `${this.modalId}-title` : null));
  readonly descriptionId = computed(() =>
    this.hasDescription() ? `${this.modalId}-description` : null,
  );
  readonly shouldRenderFooter = computed(
    () => Boolean(this.primaryLabel()) || Boolean(this.secondaryLabel()),
  );
  readonly dialogAriaLabelledby = computed(() => this.ariaLabelledby() ?? this.titleId());
  readonly dialogAriaDescribedby = computed(() => this.ariaDescribedby() ?? this.descriptionId());
  readonly resolvedAriaLabel = computed(() => this.ariaLabel() ?? null);
  readonly resolvedAriaLabelledbyAttr = computed(() =>
    this.ariaLabel() ? null : this.dialogAriaLabelledby(),
  );
  readonly resolvedCloseAriaLabel = computed(() => {
    const value: string | Signal<string> = this.closeAriaLabel();
    return isSignal(value) ? value() : value;
  });

  handleBackdropClick(): void {
    if (!this.closeOnBackdrop()) {
      return;
    }
    this.closeInternal();
  }

  handleCloseButton(): void {
    this.closeInternal();
  }

  onSecondary(): void {
    if (this.secondaryDisabled()) {
      return;
    }
    this.secondary.emit();
  }

  onPrimary(): void {
    if (this.primaryDisabled()) {
      return;
    }
    this.primary.emit();
  }

  @HostListener('document:keydown.escape', ['$event'])
  onEscape(event: Event): void {
    if (!this.open() || !this.closeOnEsc()) {
      return;
    }
    event.preventDefault();
    this.closeInternal();
  }

  private closeInternal(): void {
    this.openChange.emit(false);
    this.closed.emit();
  }
}
