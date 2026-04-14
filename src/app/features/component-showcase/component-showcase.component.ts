import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { ButtonComponent } from '../../shared/components/button/button.component';
import { BadgeComponent } from '../../shared/components/badge/badge.component';
import { CardComponent } from '../../shared/components/card/card.component';
import { AlertCardComponent } from '../../shared/components/alert-card/alert-card.component';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { BreadcrumbComponent } from '../../shared/components/breadcrumb/breadcrumb.component';
import { PaginationComponent } from '../../shared/components/pagination/pagination.component';
import { EmptyStateComponent } from '../../shared/components/empty-state/empty-state.component';
import { FormFieldComponent } from '../../shared/components/forms/form-field/form-field.component';
import { FormInputComponent } from '../../shared/components/forms/form-input/form-input.component';
import { FormSelectComponent } from '../../shared/components/forms/select/form-select.component';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';
import { BreadcrumbItem } from '../../shared/components/breadcrumb/breadcrumb.model';
import { PageInfo } from '../../shared/models/pagination.model';
import { BadgeIntent, BadgeVariant } from '../../shared/components/badge/badge.model';
import { ButtonColor, ButtonVariant, ButtonSize } from '../../shared/components/button/button.component';

export type ShowcaseTab = 'buttons' | 'forms' | 'feedback' | 'data' | 'navigation' | 'overlays';

interface TabDef { id: ShowcaseTab; label: string; }

@Component({
  selector: 'app-component-showcase',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    TitleCasePipe,
    ButtonComponent,
    BadgeComponent,
    CardComponent,
    AlertCardComponent,
    ModalComponent,
    BreadcrumbComponent,
    PaginationComponent,
    EmptyStateComponent,
    FormFieldComponent,
    FormInputComponent,
    FormSelectComponent,
    IconComponent,
    TooltipDirective,
  ],
  templateUrl: './component-showcase.component.html',
  styleUrl: './component-showcase.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ComponentShowcaseComponent {

  // ── Tabs ─────────────────────────────────────────────────────────────────
  readonly tabs: TabDef[] = [
    { id: 'buttons',    label: 'Buttons & Badges' },
    { id: 'forms',      label: 'Form Controls'    },
    { id: 'feedback',   label: 'Feedback'         },
    { id: 'data',       label: 'Data Display'     },
    { id: 'navigation', label: 'Navigation'       },
    { id: 'overlays',   label: 'Overlays'         },
  ];
  readonly activeTab = signal<ShowcaseTab>('buttons');
  setTab(id: ShowcaseTab): void  { this.activeTab.set(id); }
  isActive(id: ShowcaseTab): boolean { return this.activeTab() === id; }

  // ── Button data ───────────────────────────────────────────────────────────
  readonly intentColors: ButtonColor[]  = ['primary', 'secondary', 'success', 'warning', 'danger'];
  readonly buttonVariants: ButtonVariant[] = ['solid', 'outline', 'ghost', 'link'];
  readonly buttonSizes: ButtonSize[]    = ['sm', 'md', 'lg'];

  readonly loadingBtn   = signal(false);
  readonly loadingOutline = signal(false);

  triggerLoading(): void {
    this.loadingBtn.set(true);
    this.loadingOutline.set(true);
    setTimeout(() => { this.loadingBtn.set(false); this.loadingOutline.set(false); }, 2000);
  }

  // ── Badge data ────────────────────────────────────────────────────────────
  readonly badgeIntents: BadgeIntent[]   = ['primary', 'secondary', 'success', 'warning', 'danger', 'info'];
  readonly badgeVariants: BadgeVariant[] = ['solid', 'subtle', 'outline'];

  // ── Form controls ─────────────────────────────────────────────────────────
  readonly demoForm = new FormGroup({
    name:    new FormControl('', [Validators.required, Validators.minLength(3)]),
    email:   new FormControl('', [Validators.required, Validators.email]),
    message: new FormControl(''),
    role:    new FormControl<string | null>(null, Validators.required),
  });

  readonly roleOptions = [
    { label: 'Administrator', value: 'admin'   },
    { label: 'Manager',       value: 'manager' },
    { label: 'Viewer',        value: 'viewer'  },
  ];

  get nameControl():    FormControl { return this.demoForm.get('name')    as FormControl; }
  get emailControl():   FormControl { return this.demoForm.get('email')   as FormControl; }
  get messageControl(): FormControl { return this.demoForm.get('message') as FormControl; }
  get roleControl():    FormControl { return this.demoForm.get('role')    as FormControl; }

  readonly formSubmitted = signal(false);
  submitForm(): void {
    this.demoForm.markAllAsTouched();
    this.formSubmitted.set(true);
    setTimeout(() => this.formSubmitted.set(false), 3000);
  }

  // ── Feedback ──────────────────────────────────────────────────────────────
  readonly showDangerAlert  = signal(true);
  readonly showWarningAlert = signal(true);
  readonly showInfoAlert    = signal(true);

  // ── Data display ──────────────────────────────────────────────────────────
  readonly demoPageInfo: PageInfo = { pageNumber: 3, pageSize: 10, totalCount: 87, totalPages: 9 };
  readonly currentPageInfo = signal<PageInfo>({ ...this.demoPageInfo });

  onPageChange(event: { pageNumber: number; pageSize: number }): void {
    this.currentPageInfo.set({ ...this.currentPageInfo(), pageNumber: event.pageNumber });
  }

  readonly iconSamples = [
    'home', 'user', 'cog-6-tooth', 'bell', 'magnifying-glass',
    'envelope', 'lock-closed', 'calendar', 'chart-bar', 'document-text',
    'arrow-right', 'check-circle', 'x-circle', 'exclamation-triangle', 'information-circle',
    'cloud-arrow-up', 'trash', 'pencil', 'eye', 'star',
  ];

  // ── Navigation ────────────────────────────────────────────────────────────
  readonly breadcrumbItems: BreadcrumbItem[] = [
    { label: 'Home',      routerLink: '/'          },
    { label: 'Features',  routerLink: '/features'  },
    { label: 'Component Showcase'                  },
  ];

  // ── Overlays ──────────────────────────────────────────────────────────────
  readonly modalOpen        = signal(false);
  readonly confirmModalOpen = signal(false);
  readonly dropdownOpen     = signal(false);

  openModal(): void        { this.modalOpen.set(true);        }
  closeModal(): void       { this.modalOpen.set(false);       }
  openConfirmModal(): void { this.confirmModalOpen.set(true); }
  closeConfirmModal(): void{ this.confirmModalOpen.set(false);}
  toggleDropdown(): void   { this.dropdownOpen.update(v => !v); }
  closeDropdown(): void    { this.dropdownOpen.set(false);    }
}
