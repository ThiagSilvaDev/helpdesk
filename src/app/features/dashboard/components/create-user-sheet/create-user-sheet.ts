import { Component, computed, inject, output, signal } from '@angular/core';
import { Field, FormField, form, minLength, required, email, submit } from '@angular/forms/signals';
import { HttpErrorResponse } from '@angular/common/http';
import { HlmButtonImports } from '@app/shared/ui/helm/button';
import { HlmSheetImports } from '@app/shared/ui/helm/sheet';
import { HlmInputImports } from '@app/shared/ui/helm/input';
import { HlmLabelImports } from '@app/shared/ui/helm/label';
import { UsersService } from '@app/api/generated/users/users.service';
import type { CreateUserRequest, ProblemDetail } from '@app/api/generated/models';
import { Roles } from '@app/api/generated/models/roles';
import { DashboardFacade } from '../../data-access/dashboard.facade';

@Component({
  selector: 'app-create-user-sheet',
  imports: [
    HlmButtonImports,
    HlmSheetImports,
    HlmInputImports,
    HlmLabelImports,
    FormField,
  ],
  templateUrl: './create-user-sheet.html',
})
export class CreateUserSheetComponent {
  private readonly usersService = inject(UsersService);
  protected readonly facade = inject(DashboardFacade);

  readonly userCreated = output<void>();

  protected readonly errorMessage = signal<string | null>(null);

  protected readonly roles = Object.values(Roles);

  protected readonly userPayload = signal<CreateUserRequest>({
    name: '',
    email: '',
    password: '',
    role: Roles.ROLE_USER,
  });

  protected readonly userForm = form(this.userPayload, (schemaPath) => {
    required(schemaPath.name, { message: 'Name is required.' });
    minLength(schemaPath.name, 3, { message: 'Name must be at least 3 characters.' });
    required(schemaPath.email, { message: 'Email is required.' });
    email(schemaPath.email, { message: 'Must be a valid email.' });
    required(schemaPath.password, { message: 'Password is required.' });
    minLength(schemaPath.password, 8, { message: 'Password must be at least 8 characters.' });
  });

  protected readonly submitting = computed(() => this.userForm().submitting());

  protected fieldErrors(field: Field<unknown>) {
    const state = field();
    return state.touched() && state.invalid() ? state.errors() : [];
  }

  protected async submitForm(ctx: any): Promise<void> {
    if (this.submitting()) return;
    this.errorMessage.set(null);

    try {
      await submit(this.userForm, {
        action: async () => {
          await this.usersService.createUser(this.userPayload());

          this.userForm().reset({
             name: '',
             email: '',
             password: '',
             role: Roles.ROLE_USER,
          });
          this.userCreated.emit();
          ctx.close();
        },
      });
    } catch (error) {
      this.errorMessage.set(this.describeError(error));
    }
  }

  private describeError(error: unknown): string {
    if (error instanceof HttpErrorResponse) {
      const problem = error.error as ProblemDetail | null;
      return problem?.detail ?? problem?.title ?? error.message ?? 'Unable to create user.';
    }
    return error instanceof Error ? error.message : 'Unable to create user.';
  }
}
