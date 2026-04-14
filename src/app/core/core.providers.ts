import {
  APP_INITIALIZER,
  ErrorHandler,
  EnvironmentProviders,
  Provider,
  provideZonelessChangeDetection,
  inject,
} from '@angular/core';
import { firstValueFrom, of } from 'rxjs';
import { provideTranslateService, TranslateLoader } from '@ngx-translate/core';
import { GLOBAL_CONFIG_PROVIDERS } from './config/global-config';
import { AuthService } from './services/auth.service';
import { GlobalErrorHandler } from './error-handling/global-error-handler';
import { AUTH_API } from './models/auth/auth-api.token';

/** Provides minimal inline translations so LanguageSwitcherComponent labels render. */
class StaticTranslateLoader extends TranslateLoader {
  private readonly dict = {
    language: { english: 'English', arabic: 'العربية' },
  };
  override getTranslation(_lang: string) {
    return of(this.dict);
  }
}

/**
 * Restore the persisted auth session from IndexedDB before the router
 * evaluates any guards.  Without this, `AuthService.hydrated()` would
 * stay `false` forever and every auth guard would hang indefinitely.
 */
function initAuth(): () => Promise<void> {
  const auth = inject(AuthService);
  return () => firstValueFrom(auth.init$());
}

export const CORE_PROVIDERS: (EnvironmentProviders | Provider)[] = [
  provideZonelessChangeDetection(),
  ...GLOBAL_CONFIG_PROVIDERS,
  { provide: ErrorHandler, useClass: GlobalErrorHandler },
  AUTH_API,
  provideTranslateService({
    defaultLanguage: 'en',
    loader: { provide: TranslateLoader, useClass: StaticTranslateLoader },
  }),
  {
    provide: APP_INITIALIZER,
    useFactory: initAuth,
    multi: true,
  },
];
