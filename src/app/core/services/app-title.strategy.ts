import { inject, Injectable } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { APP_CONFIG } from '../config/environment.tokens';

@Injectable()
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly appConfig = inject(APP_CONFIG);

  override updateTitle(routerState: RouterStateSnapshot): void {
    const pageTitle = this.buildTitle(routerState);
    const appName = this.appConfig.appName;

    this.title.setTitle(pageTitle ? `${pageTitle} | ${appName}` : appName);
  }
}
