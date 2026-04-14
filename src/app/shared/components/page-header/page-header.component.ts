import { ChangeDetectionStrategy, Component, EventEmitter, Output, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { RouterCommands } from '../../models/value-types.model';
import { toSignal } from '@angular/core/rxjs-interop';
import { startWith } from 'rxjs';

@Component({
  selector: 'page-header',
  standalone: true,
  imports: [RouterLink, TranslateModule],
  templateUrl: './page-header.component.html',
  styleUrls: ['./page-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderComponent {
  private readonly t = inject(TranslateService);
  private readonly langChange = toSignal(this.t.onLangChange.pipe(startWith(null)));

  readonly title = input.required<string>();
  readonly backLabel = input('');
  readonly backAriaLabel = input('Go back');
  readonly backRouterLink = input<string | RouterCommands | undefined>(undefined);
  readonly showBack = input(true);

  readonly showBackButton = computed(() => this.showBack());
  readonly useBackRouterLink = computed(() => Boolean(this.backRouterLink()));
  readonly backLabelText = computed(() => {
    this.langChange();
    return this.t.instant(this.backLabel());
  });
  readonly titleText = computed(() => {
    this.langChange();
    return this.t.instant(this.title());
  });

  @Output() back = new EventEmitter<void>();

  onBackClick(): void {
    this.back.emit();
  }
}
