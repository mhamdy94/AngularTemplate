import { InjectionToken } from '@angular/core';
import { AppConfig, Environment } from './app-config.model';

export const APP_CONFIG: InjectionToken<AppConfig> = new InjectionToken<AppConfig>('app.config', {
  providedIn: 'root',
  factory: () => ({
    production: false,
    apiUrl: 'https://api.example.com',
    appName: 'Boilerplate App',
    version: '1.0.0',
    branding: {
      shortName: 'App',
      assets: {
        logoSrc: 'assets/imgs/logo.svg',
        loginVisualSrc: 'assets/imgs/login-visual.svg',
      },
    },
  }),
});

export const ENVIRONMENT: InjectionToken<Environment> = new InjectionToken<Environment>('environment', {
  providedIn: 'root',
  factory: () => ({
    production: false,
    apiUrl: 'https://api.example.com',
    mockAuthLatencyMs: 0,
  }),
});
