import { Provider } from '@angular/core';

import { APP_CONFIG, ENVIRONMENT } from './environment.tokens';
import { AppConfig } from './app-config.model';
import {
  DEFAULT_VALIDATION_MESSAGES,
  VALIDATION_MESSAGES_TOKEN,
} from '../../shared/components/validation/validation-messages.token';
import {
  ALERT_CARD_PALETTES,
  DEFAULT_ALERT_CARD_PALETTES,
} from '../../shared/components/alert-card/alert-card.tokens';
import {
  DEFAULT_EMPTY_STATE_CONFIG,
  EMPTY_STATE_CONFIG,
} from '../../shared/components/empty-state/empty-state.config';

const baseAppConfig: AppConfig = {
  production: false,
  apiUrl: 'https://api.example.com',
  appName: 'Boilerplate App',
  version: '1.0.0',
  branding: {
    shortName: 'Boilerplate',
    assets: {
      logoSrc: 'assets/imgs/BoilerplateLogo.svg',
      loginVisualSrc: 'assets/imgs/Login.svg',
    },
  },
};

export const GLOBAL_CONFIG_PROVIDERS: Provider[] = [
  { provide: APP_CONFIG, useValue: baseAppConfig },
  {
    provide: ENVIRONMENT,
    useValue: {
      production: baseAppConfig.production,
      apiUrl: baseAppConfig.apiUrl,
      mockAuthLatencyMs: 900,
    },
  },
  { provide: VALIDATION_MESSAGES_TOKEN, useValue: DEFAULT_VALIDATION_MESSAGES },
  { provide: ALERT_CARD_PALETTES, useValue: DEFAULT_ALERT_CARD_PALETTES },
  { provide: EMPTY_STATE_CONFIG, useValue: DEFAULT_EMPTY_STATE_CONFIG },
];
