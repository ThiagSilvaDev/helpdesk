import { Component, computed, inject, output, signal } from '@angular/core';
import { Field, FormField, form, minLength, required, submit } from '@angular/forms/signals';
import { HttpErrorResponse } from '@angular/common/http';
import { HlmButtonImports } from '@app/shared/ui/helm/button';
import { HlmSheetImports } from '@app/shared/ui/helm/sheet';
import { HlmInputImports } from '@app/shared/ui/helm/input';
import { HlmLabelImports } from '@app/shared/ui/helm/label';
import { StaffTicketsService } from '@app/api/generated/staff-tickets/staff-tickets.service';
import { UserTicketsService } from '@app/api/generated/user-tickets/user-tickets.service';
import type { CreateStaffTicketRequest, CreateUserTicketRequest, ProblemDetail } from '@app/api/generated/models';
import { TicketPriority } from '@app/api/generated/models/ticketPriority';
import { DashboardFacade } from '../../data-access/dashboard.facade';

@Component({
  selector: 'app-create-ticket-sheet',
  imports: [
    HlmButtonImports,
    HlmSheetImports,
    HlmInputImports,
    HlmLabelImports,
    FormField,
  ],
  templateUrl: './create-ticket-sheet.html',
})
export class CreateTicketSheetComponent {
  private readonly staffTicketsService = inject(StaffTicketsService);
  private readonly userTicketsService = inject(UserTicketsService);
  protected readonly facade = inject(DashboardFacade);

  readonly ticketCreated = output<void>();

  protected readonly errorMessage = signal<string | null>(null);

  protected readonly priorities = Object.values(TicketPriority);

  protected readonly ticketPayload = signal<CreateStaffTicketRequest>({
    title: '',
    description: '',
    priority: TicketPriority.LOW,
    requesterId: 0,
  });

  protected readonly ticketForm = form(this.ticketPayload, (schemaPath) => {
    required(schemaPath.title, { message: 'Title is required.' });
    minLength(schemaPath.title, 5, { message: 'Title must be at least 5 characters.' });
    required(schemaPath.description, { message: 'Description is required.' });
    minLength(schemaPath.description, 10, { message: 'Description must be at least 10 characters.' });
  });

  protected readonly submitting = computed(() => this.ticketForm().submitting());

  protected fieldErrors(field: Field<unknown>) {
    const state = field();
    return state.touched() && state.invalid() ? state.errors() : [];
  }

  protected async submitForm(ctx: any): Promise<void> {
    if (this.submitting()) return;
    this.errorMessage.set(null);

    try {
      await submit(this.ticketForm, {
        action: async () => {
          const payload = this.ticketPayload();

          if (this.facade.isStaff()) {
            const requesterId = payload.requesterId || this.facade.currentUserId();
            if (!requesterId) throw new Error('Requester ID is required for staff.');
            await this.staffTicketsService.createTicketAsStaff({
              ...payload,
              requesterId,
            });
          } else {
            const userPayload: CreateUserTicketRequest = {
              title: payload.title,
              description: payload.description,
            };
            await this.userTicketsService.createAuthenticatedUserTicket(userPayload);
          }

          this.ticketForm().reset({
             title: '',
             description: '',
             priority: TicketPriority.LOW,
             requesterId: 0,
          });
          this.ticketCreated.emit();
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
      return problem?.detail ?? problem?.title ?? error.message ?? 'Unable to create ticket.';
    }
    return error instanceof Error ? error.message : 'Unable to create ticket.';
  }
}
