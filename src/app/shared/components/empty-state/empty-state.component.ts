import {
  ChangeDetectionStrategy,
  Component,
  ContentChild,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  Signal,
  computed,
  inject,
  isSignal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';

import { TranslateService } from '@ngx-translate/core';

import { IconComponent } from '../icon/icon.component';
import { ButtonComponent } from '../button/button.component';
import { ButtonColor, ButtonSize, ButtonVariant } from '../button/button.model';
import { EMPTY_STATE_CONFIG, EmptyStateConfig, IconMode } from './empty-state.config';
import { MaybeSignal } from './empty-state.model';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [CommonModule, IconComponent, ButtonComponent],
  templateUrl: './empty-state.component.html',
  styleUrls: ['./empty-state.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EmptyStateComponent {
  private readonly t: TranslateService = inject(TranslateService);
  private readonly defaults: EmptyStateConfig = inject(EMPTY_STATE_CONFIG);

  private readonly defaultTitle = toSignal(this.t.stream('emptyState.title'), {
    initialValue: '',
  });

  @Input() title?: MaybeSignal<string>;
  @Input() description?: MaybeSignal<string>;
  @Input() actionLabel?: MaybeSignal<string>;

  readonly titleText = computed(() => {
    const v: MaybeSignal<string> | undefined = this.title;
    if (v == null) return this.defaultTitle();
    return isSignal(v) ? v() : v;
  });

  readonly descriptionText = computed(() => {
    const v: MaybeSignal<string> | undefined = this.description;
    return v == null ? '' : isSignal(v) ? v() : v;
  });

  readonly actionLabelText = computed(() => {
    const v: MaybeSignal<string> | undefined = this.actionLabel;
    return v == null ? '' : isSignal(v) ? v() : v;
  });

  @Input() iconName: string | null = this.defaults.iconName;
  @Input() iconSize = this.defaults.iconSize;
  @Input() iconType: IconMode = this.defaults.iconType;
  @Input() iconLabel?: string;

  @Input() accentColor = this.defaults.accentColor;
  @Input() accentHoverColor = this.defaults.accentHoverColor;
  @Input() badgeBackground = this.defaults.badgeBackground;
  @Input() badgeColor = this.defaults.badgeColor;

  @Input() actionIcon: string | null = this.defaults.actionIcon;
  @Input() actionIconType: IconMode = this.defaults.actionIconType;
  @Input() actionVariant: ButtonVariant = this.defaults.actionVariant;
  @Input() actionColor: ButtonColor = this.defaults.actionColor;
  @Input() actionSize: ButtonSize = this.defaults.actionSize;
  @Input() actionFullWidth = this.defaults.actionFullWidth;
  @Input() actionDisabled = false;
  @Input() actionLoading = false;
  @Input() actionType: 'button' | 'submit' | 'reset' = 'button';

  @Input() ariaLive: 'polite' | 'assertive' | 'off' = 'polite';

  @Output() action = new EventEmitter<void>();

  @ContentChild('[empty-state-figure]', { read: ElementRef })
  private figureSlot?: ElementRef<HTMLElement>;

  @ContentChild('[empty-state-actions]', { read: ElementRef })
  private actionsSlot?: ElementRef<HTMLElement>;

  get hasCustomFigure(): boolean {
    return !!this.figureSlot;
  }

  get hasCustomActions(): boolean {
    return !!this.actionsSlot;
  }

  get hasActions(): boolean {
    return this.hasCustomActions || !!this.actionLabelText();
  }

  get showFigure(): boolean {
    return !!this.iconName || this.hasCustomFigure;
  }

  get accentHoverResolved(): string {
    return this.accentHoverColor || this.accentColor;
  }

  get showDescription(): boolean {
    return !!this.descriptionText();
  }

  get showActionButton(): boolean {
    return !this.hasCustomActions && !!this.actionLabelText();
  }

  get showActionIcon(): boolean {
    return !!this.actionIcon;
  }

  onActionClick(): void {
    if (this.actionDisabled || this.actionLoading) return;
    this.action.emit();
  }
}
