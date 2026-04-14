import { NgClass } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Output,
  computed,
  inject,
  input,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslateModule } from '@ngx-translate/core';
import { TranslateService } from '@ngx-translate/core';
import { startWith } from 'rxjs';

import {
  ALERT_CARD_PALETTES,
  AlertPalette,
  AlertCardPalettes,
  AlertSeverity,
} from './alert-card.tokens';
import { AlertVariant } from './alert-card.model';

@Component({
  selector: 'alert-card',
  standalone: true,
  imports: [NgClass, TranslateModule],
  templateUrl: './alert-card.component.html',
  styleUrls: ['./alert-card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertCardComponent {
  readonly title = input('');
  readonly description = input('');
  readonly severity = input<AlertSeverity>('danger');
  readonly variant = input<AlertVariant>('inline');
  readonly dismissible = input(false);
  readonly dismissAriaLabel = input('');

  @Output() readonly dismiss = new EventEmitter<void>();

  private readonly palettes: AlertCardPalettes = inject(ALERT_CARD_PALETTES);
  private readonly translate: TranslateService = inject(TranslateService);
  private readonly langChange = toSignal(this.translate.onLangChange.pipe(startWith(null)));

  readonly palette = computed<AlertPalette>(() => this.palettes[this.severity()]);
  readonly variantClass = computed(() =>
    this.variant() === 'toast' ? 'alert-card--toast' : 'alert-card--inline',
  );
  readonly showTitle = computed(() => Boolean(this.title()));
  readonly showDescription = computed(() => Boolean(this.description()));
  readonly showDismiss = computed(() => this.dismissible());
  readonly dismissLabel = computed(() => {
    this.langChange();
    const label: string = this.dismissAriaLabel();
    return label ? this.translate.instant(label) : this.translate.instant('alert.dismissAriaLabel');
  });

  onDismiss(): void {
    this.dismiss.emit();
  }
}
