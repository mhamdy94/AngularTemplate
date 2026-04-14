import { InjectionToken } from '@angular/core';
import { ButtonColor, ButtonSize, ButtonVariant } from '../button/button.component';

export type IconMode = 'outline' | 'solid' | 'mini';

export interface EmptyStateConfig {
  iconName: string | null;
  iconSize: number;
  iconType: IconMode;
  iconLabel?: string;
  accentColor: string;
  accentHoverColor: string;
  badgeBackground: string;
  badgeColor: string;
  actionIcon: string | null;
  actionIconType: IconMode;
  actionVariant: ButtonVariant;
  actionColor: ButtonColor;
  actionSize: ButtonSize;
  actionFullWidth: boolean;
}

export const DEFAULT_EMPTY_STATE_CONFIG: EmptyStateConfig = {
  iconName: 'document',
  iconSize: 72,
  iconType: 'outline',
  accentColor: '#f4a01c',
  accentHoverColor: '#d9840a',
  badgeBackground: '#eef2ff',
  badgeColor: '#0c2f59',
  actionIcon: 'plus',
  actionIconType: 'outline',
  actionVariant: 'solid',
  actionColor: 'primary',
  actionSize: 'md',
  actionFullWidth: false,
};

export const EMPTY_STATE_CONFIG: InjectionToken<EmptyStateConfig> = new InjectionToken<EmptyStateConfig>('EMPTY_STATE_CONFIG', {
  providedIn: 'root',
  factory: () => DEFAULT_EMPTY_STATE_CONFIG,
});
