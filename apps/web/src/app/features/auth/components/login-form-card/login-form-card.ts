import { Component, input, output, signal } from '@angular/core';
import { Field, FormField } from '@angular/forms/signals';
import { provideIcons } from '@ng-icons/core';
import { lucideEye, lucideEyeClosed } from '@ng-icons/lucide';
import { HlmButtonImports } from '@app/shared/ui/helm/button';
import { HlmCardImports } from '@app/shared/ui/helm/card';
import { HlmIconImports } from '@app/shared/ui/helm/icon';
import { HlmInputImports } from '@app/shared/ui/helm/input';
import { HlmLabelImports } from '@app/shared/ui/helm/label';
import { LoginForm } from '../../models/login-form';

@Component({
  selector: 'app-login-form-card',
  imports: [
    HlmButtonImports,
    HlmCardImports,
    HlmIconImports,
    HlmInputImports,
    FormField,
    HlmLabelImports,
  ],
  providers: [provideIcons({ lucideEye, lucideEyeClosed })],
  templateUrl: './login-form-card.html',
})
export class LoginFormCardComponent {
  private static nextId = 0;

  readonly form = input.required<LoginForm>();
  readonly errorMessage = input<string | null>(null);
  readonly submitting = input(false);
  readonly submitted = output<void>();

  protected readonly emailErrorId = `login-email-errors-${LoginFormCardComponent.nextId}`;
  protected readonly passwordErrorId = `login-password-errors-${LoginFormCardComponent.nextId++}`;
  protected readonly showPassword = signal(false);

  protected get loginForm(): LoginForm {
    return this.form();
  }

  protected fieldErrors(field: Field<unknown>) {
    const state = field();
    return state.touched() && state.invalid() ? state.errors() : [];
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.emit();
  }

  protected preserveInputFocus(event: Event): void {
    event.preventDefault();
  }

  protected togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }
}
