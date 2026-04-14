export interface AppConfig {
  production: boolean;
  apiUrl: string;
  appName: string;
  version: string;
  branding?: {
    shortName: string;
    assets: {
      logoSrc: string;
      loginVisualSrc: string;
    };
  };
}

export interface Environment {
  production: boolean;
  apiUrl: string;
  mockAuthLatencyMs?: number;
}
