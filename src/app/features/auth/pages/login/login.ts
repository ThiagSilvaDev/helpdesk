import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { email, form, minLength, required, submit } from '@angular/forms/signals';
import { appPaths } from '@app/app.paths';
import { LoginRequest } from '@app/api/models/login-request';
import { ProblemDetail } from '@app/api/models/problem-detail';
import { AuthService } from '@app/core/auth/auth-service';
import { LoginFormCardComponent } from '../../components/login-form-card/login-form-card';
import { LoginForm } from '../../models/login-form';

@Component({
  selector: 'app-login',
  imports: [LoginFormCardComponent],
  templateUrl: './login.html',
})
export class LoginPage {
  private readonly authService = inject(AuthService);
  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly router = inject(Router);

  protected readonly loginPayload = signal<LoginRequest>({
    email: '',
    password: '',
  });

  protected readonly loginForm: LoginForm = form(this.loginPayload, (schemaPath) => {
    required(schemaPath.email, { message: 'Email is required.' });
    email(schemaPath.email, { message: 'Enter a valid email address.' });
    required(schemaPath.password, { message: 'Password is required.' });
    minLength(schemaPath.password, 6, {
      message: 'Password must have at least 6 characters.',
    });
  });

  protected readonly errorMessage = signal<string | null>(null);
  protected readonly submitting = computed(() => this.loginForm().submitting());

  protected async submitForm(): Promise<void> {
    if (this.submitting()) {
      return;
    }

    this.errorMessage.set(null);

    try {
      await submit(this.loginForm, {
        action: async () => {
          await this.authService.login(this.loginPayload());

          this.loginForm.password().reset('');
          await this.router.navigateByUrl(this.getReturnUrl());
        },
      });
    } catch (error) {
      this.errorMessage.set(this.describeError(error));
    }
  }

  private describeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const problem = error.error as ProblemDetail | null;
      return problem?.detail ?? problem?.title ?? error.message ?? 'Unable to sign in right now.';
    }

    return 'Unable to sign in right now.';
  }

  private getReturnUrl(): string {
    const returnUrl = this.activatedRoute.snapshot.queryParamMap.get('returnUrl');

    if (!returnUrl || !returnUrl.startsWith('/') || returnUrl.startsWith('//')) {
      return appPaths.root;
    }

    return returnUrl === appPaths.login ? appPaths.root : returnUrl;
  }
}
