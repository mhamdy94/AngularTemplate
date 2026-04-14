import { Signal } from '@angular/core';
import { ButtonColor, ButtonSize, ButtonVariant } from '../button/button.model';

export type ModalSize = 'sm' | 'md' | 'lg';
export type ModalHeroTone = 'brand' | 'danger' | 'warning' | 'neutral' | 'info';

export type ModalOptions = {
  title?: string;
  description?: string;
  size?: ModalSize;
  heroIcon?: string;
  heroTone?: ModalHeroTone;
  hideCloseButton?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEsc?: boolean;
  closeAriaLabel?: string | Signal<string>;
  primaryLabel?: string;
  primaryVariant?: ButtonVariant;
  primaryColor?: ButtonColor;
  primarySize?: ButtonSize;
  primaryDisabled?: boolean;
  secondaryLabel?: string;
  secondaryVariant?: ButtonVariant;
  secondaryColor?: ButtonColor;
  secondarySize?: ButtonSize;
  secondaryDisabled?: boolean;
  ariaLabel?: string;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
};
