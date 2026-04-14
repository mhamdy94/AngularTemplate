import { InjectionToken } from '@angular/core';

export type AlertSeverity = 'danger' | 'warning' | 'info';

export interface AlertPalette {
  container: string;
  iconWrap: string;
  text: string;
  dismiss: string;
}

export type AlertCardPalettes = Record<AlertSeverity, AlertPalette>;

export const DEFAULT_ALERT_CARD_PALETTES: AlertCardPalettes = {
  danger: {
    container: 'border-rose-100 bg-rose-50/70',
    iconWrap: 'bg-rose-100 text-rose-600',
    text: 'text-rose-700',
    dismiss: 'text-rose-400 hover:text-rose-600',
  },
  warning: {
    container: 'border-amber-200 bg-amber-50',
    iconWrap: 'bg-amber-100 text-amber-600',
    text: 'text-amber-800',
    dismiss: 'text-amber-400 hover:text-amber-600',
  },
  info: {
    container: 'border-sky-200 bg-sky-50',
    iconWrap: 'bg-sky-100 text-sky-600',
    text: 'text-sky-800',
    dismiss: 'text-sky-400 hover:text-sky-600',
  },
};

export const ALERT_CARD_PALETTES: InjectionToken<AlertCardPalettes> = new InjectionToken<AlertCardPalettes>('ALERT_CARD_PALETTES', {
  providedIn: 'root',
  factory: () => DEFAULT_ALERT_CARD_PALETTES,
});
