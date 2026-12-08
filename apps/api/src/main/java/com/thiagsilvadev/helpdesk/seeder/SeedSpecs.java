package com.thiagsilvadev.helpdesk.seeder;

import com.thiagsilvadev.helpdesk.entity.ticket.TicketPriority;
import com.thiagsilvadev.helpdesk.entity.user.Roles;

public final class SeedSpecs {

    public record UserSpec(String name, String email, String password, Roles role, boolean active) {}

    public record TicketSpec(
            String title,
            String description,
            String clientEmail,
            TicketPriority priority,
            String technicianEmail,
            TicketFinalState finalState) {}

    public record CommentSpec(String ticketTitle, String authorEmail, String content) {}

    public enum TicketFinalState {
        KEEP_OPEN,
        CLOSE,
        CANCEL
    }

    private SeedSpecs() {}
}
