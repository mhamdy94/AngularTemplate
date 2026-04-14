import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';

import { AUTH_API } from '../../core/models/auth/auth-api.token';
import { AuthService } from '../../core/services/auth.service';
import { LoginResponseType } from '../../core/models/auth/login-response-type.enum';
import { ButtonComponent } from '../../shared/components/button/button.component';
import { FormFieldComponent } from '../../shared/components/forms/form-field/form-field.component';
import { FormInputComponent } from '../../shared/components/forms/form-input/form-input.component';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { APP_CONFIG } from '../../core/config/environment.tokens';
import { AppConfig } from '../../core/config/app-config.model';

@Component({
  selector: 'app-login-layout',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ButtonComponent,
    FormFieldComponent,
    FormInputComponent,
    IconComponent,
  ],
  templateUrl: './login-layout.component.html',
  styleUrls: ['./login-layout.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginLayoutComponent {
  private readonly authApi = inject(AUTH_API.provide);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  readonly appConfig = inject<AppConfig>(APP_CONFIG);

  readonly form = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required]),
  });

  readonly loading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  get usernameControl(): FormControl { return this.form.get('username') as FormControl; }
  get passwordControl(): FormControl { return this.form.get('password') as FormControl; }

  submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.loading()) return;

    const { username, password } = this.form.getRawValue();
    this.loading.set(true);
    this.errorMessage.set(null);

    this.authApi.login({ username: username!, password: password! }).subscribe({
      next: (res) => {
        this.loading.set(false);
        if (res.responseType === LoginResponseType.Success && res.token && res.user) {
          this.authService.login(res.token, res.user);
          const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') ?? '/components';
          void this.router.navigateByUrl(returnUrl);
        } else if (res.responseType === LoginResponseType.Suspended) {
          this.errorMessage.set('Your account has been suspended. Please contact support.');
        } else {
          this.errorMessage.set('Invalid email or password. Try: password');
        }
      },
      error: () => {
        this.loading.set(false);
        this.errorMessage.set('An unexpected error occurred. Please try again.');
      },
    });
  }
}
