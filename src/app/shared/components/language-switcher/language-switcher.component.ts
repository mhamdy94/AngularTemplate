import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';

import { _, TranslateService } from '@ngx-translate/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { map } from 'rxjs';
import { Lang, LocaleCode } from './language-switcher.model';

@Component({
  selector: 'language-switcher',
  standalone: true,
  templateUrl: './language-switcher.component.html',
  styleUrls: ['./language-switcher.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LanguageSwitcherComponent {
  private readonly doc: Document = inject(DOCUMENT);
  private readonly t: TranslateService = inject(TranslateService);

  private readonly currentLangSig = toSignal(this.t.onLangChange.pipe(map((event) => event.lang)), {
    initialValue: this.t.currentLang || this.t.defaultLang || 'en',
  });
  readonly currentLang = computed(() => this.currentLangSig());

  private readonly englishLabel = toSignal(this.t.stream(_('language.english')), {
    initialValue: '',
  });
  private readonly arabicLabel = toSignal(this.t.stream(_('language.arabic')), {
    initialValue: '',
  });

  readonly locales = computed(() => [
    {
      code: 'en-US' as const,
      label: this.englishLabel,
    },
    {
      code: 'ar-EG' as const,
      label: this.arabicLabel,
    },
  ]);

  isActive(code: LocaleCode): boolean {
    return this.currentLang() === this.toLang(code);
  }

  buildLocaleUrl(target: LocaleCode): string {
    const view: (Window & typeof globalThis) | null = this.doc.defaultView;
    if (!view) return `/${target}`;

    const { pathname, search, hash }: Location = view.location;

    const normalizedPath: string = pathname.replace(/^\/(en-US|ar-EG)(?=\/|$)/, '');
    const ensuredPath: string = normalizedPath.startsWith('/')
      ? normalizedPath
      : `/${normalizedPath}`;

    return `/${target}${ensuredPath}${search}${hash}`;
  }

  onLocaleClick(event: MouseEvent, target: LocaleCode): void {
    if (this.isActive(target)) {
      event.preventDefault();
      return;
    }

    // full reload with new locale prefix
    event.preventDefault();
    const view: (Window & typeof globalThis) | null = this.doc.defaultView;
    if (!view) return;

    view.location.assign(this.buildLocaleUrl(target));
  }

  private toLang(code: LocaleCode): Lang {
    return code.startsWith('ar') ? 'ar' : 'en';
  }
}
