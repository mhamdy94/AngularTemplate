import { inject, Injectable, signal } from '@angular/core';
import { APP_CONFIG } from '../config/environment.tokens';

@Injectable({ providedIn: 'root' })
export class ApiConfigService {
  private readonly appConfig = inject(APP_CONFIG);
  private readonly baseUrlSig = signal<string>(this.appConfig.apiUrl);

  get baseUrl(): string {
    return this.baseUrlSig();
  }

  setBaseUrl(url: string): void {
    this.baseUrlSig.set(url);
  }
}
