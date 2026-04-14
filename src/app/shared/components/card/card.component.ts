import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ElementRef,
  computed,
  input,
} from '@angular/core';
import { NgClass } from '@angular/common';

import { CardPadding, CardVariant } from './card.model';
export type { CardPadding, CardVariant } from './card.model';

@Component({
  selector: 'card',
  standalone: true,
  imports: [NgClass],
  templateUrl: './card.component.html',
  styleUrls: ['./card.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CardComponent {
  readonly variant = input<CardVariant>('elevated');
  readonly padding = input<CardPadding>('md');
  readonly clickable = input(false);
  readonly hoverable = input(true);
  readonly disabled = input(false);
  readonly title = input<string | undefined>(undefined);
  readonly subtitle = input<string | undefined>(undefined);
  readonly cardClass = input('');
  readonly headerClass = input('');
  readonly contentClass = input('');
  readonly footerClass = input('');
  readonly mediaClass = input('');

  @ContentChild('[card-header]', { read: ElementRef })
  private headerContent?: ElementRef<HTMLElement>;

  @ContentChild('[card-media]', { read: ElementRef })
  private mediaContent?: ElementRef<HTMLElement>;

  @ContentChild('[card-footer]', { read: ElementRef })
  private footerContent?: ElementRef<HTMLElement>;

  @ContentChild('[card-content]', { read: ElementRef })
  private contentSlot?: ElementRef<HTMLElement>;

  // ---- slot presence helpers ----
  get hasProjectedHeader(): boolean {
    return !!this.headerContent;
  }

  get hasHeader(): boolean {
    return this.hasProjectedHeader || Boolean(this.title()) || Boolean(this.subtitle());
  }

  get hasMedia(): boolean {
    return !!this.mediaContent;
  }

  get hasFooter(): boolean {
    return !!this.footerContent;
  }

  get hasProjectedContent(): boolean {
    return !!this.contentSlot;
  }

  // ---- host CSS classes ----
  readonly hostClasses = computed(() => {
    const classes: Array<string | null> = [
      'app-card',
      `app-card--${this.variant()}`,
      `app-card--padding-${this.padding()}`,
      this.clickable() && !this.disabled() ? 'app-card--clickable' : null,
      this.hoverable() && !this.disabled() ? 'app-card--hoverable' : null,
      this.disabled() ? 'app-card--disabled' : null,
      this.cardClass().trim() ? this.cardClass() : null,
    ];

    return classes.filter((klass): klass is string => !!klass);
  });
}
