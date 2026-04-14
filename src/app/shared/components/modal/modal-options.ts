import { ModalOptions } from './modal.model';

export const DEFAULT_MODAL_OPTIONS: ModalOptions = {
  size: 'lg',
  secondaryVariant: 'outline',
  secondaryColor: 'neutral',
};

export const withModalDefaults: (options: ModalOptions) => ModalOptions = (
  options: ModalOptions,
): ModalOptions => ({
  ...DEFAULT_MODAL_OPTIONS,
  ...options,
});
