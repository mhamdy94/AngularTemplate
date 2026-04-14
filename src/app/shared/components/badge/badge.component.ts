import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { NgClass } from '@angular/common';
import { BadgeIntent, BadgeSize, BadgeVariant } from './badge.model';
export type { BadgeIntent, BadgeVariant, BadgeSize } from './badge.model';

@Component({
  selector: 'app-badge',
  standalone: true,
  imports: [NgClass],
  template: `
    <span [ngClass]="hostClasses()"><ng-content></ng-content></span>
  `,
  styleUrls: ['./badge.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgeComponent {
  readonly intent  = input<BadgeIntent>('primary');
  readonly variant = input<BadgeVariant>('solid');
  readonly size    = input<BadgeSize>('md');

  readonly hostClasses = computed(() => [
    'badge',
    `badge--${this.intent()}`,
    `badge--${this.variant()}`,
    `badge--size-${this.size()}`,
  ]);
}
