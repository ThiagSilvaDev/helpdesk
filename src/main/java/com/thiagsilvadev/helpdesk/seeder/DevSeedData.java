package com.thiagsilvadev.helpdesk.seeder;

import com.thiagsilvadev.helpdesk.entity.ticket.TicketPriority;
import com.thiagsilvadev.helpdesk.entity.user.Roles;
import java.util.List;

public final class DevSeedData {

    public static List<SeedSpecs.UserSpec> extraUsers() {
        return List.of(
                new SeedSpecs.UserSpec(
                        "Alicia Customer", "alicia.customer@helpdesk.local", "User@123456", Roles.ROLE_USER, true),
                new SeedSpecs.UserSpec(
                        "Bruno Finance", "bruno.finance@helpdesk.local", "User@123456", Roles.ROLE_USER, true),
                new SeedSpecs.UserSpec("Carol VIP", "carol.vip@helpdesk.local", "User@123456", Roles.ROLE_USER, true),
                new SeedSpecs.UserSpec(
                        "Diego Field Tech", "diego.tech@helpdesk.local", "Tech@123456", Roles.ROLE_TECHNICIAN, true),
                new SeedSpecs.UserSpec(
                        "Erika Former Client", "erika.former@helpdesk.local", "User@123456", Roles.ROLE_USER, false));
    }

    public static List<SeedSpecs.TicketSpec> tickets() {
        return List.of(
                new SeedSpecs.TicketSpec(
                        "Cannot access customer portal",
                        "Login succeeds but the dashboard keeps redirecting back to the sign-in page.",
                        "carol.vip@helpdesk.local",
                        TicketPriority.URGENT,
                        null,
                        SeedSpecs.TicketFinalState.KEEP_OPEN),
                new SeedSpecs.TicketSpec(
                        "Printer offline in finance office",
                        "The network printer is visible but every print job stays queued indefinitely.",
                        "bruno.finance@helpdesk.local",
                        TicketPriority.MEDIUM,
                        "tech@helpdesk.local",
                        SeedSpecs.TicketFinalState.KEEP_OPEN),
                new SeedSpecs.TicketSpec(
                        "VPN disconnects every afternoon",
                        "Remote access drops after a few minutes around 3 PM and reconnecting only works temporarily.",
                        "alicia.customer@helpdesk.local",
                        TicketPriority.HIGH,
                        "diego.tech@helpdesk.local",
                        SeedSpecs.TicketFinalState.KEEP_OPEN),
                new SeedSpecs.TicketSpec(
                        "Email signatures missing company branding",
                        "New outbound emails are being sent without the standardized footer and legal disclaimer.",
                        "user@helpdesk.local",
                        TicketPriority.LOW,
                        "tech@helpdesk.local",
                        SeedSpecs.TicketFinalState.CLOSE),
                new SeedSpecs.TicketSpec(
                        "Workstation replacement request",
                        "Laptop battery health is below 40 percent and the machine overheats during video calls.",
                        "carol.vip@helpdesk.local",
                        TicketPriority.HIGH,
                        "diego.tech@helpdesk.local",
                        SeedSpecs.TicketFinalState.CLOSE),
                new SeedSpecs.TicketSpec(
                        "Duplicate billing notifications",
                        "The requester reported duplicate notices, but finance confirmed the issue was caused by user filters.",
                        "bruno.finance@helpdesk.local",
                        TicketPriority.TRIAGE,
                        null,
                        SeedSpecs.TicketFinalState.CANCEL),
                new SeedSpecs.TicketSpec(
                        "Wi-Fi dead spot in meeting room",
                        "Signal drops near the back wall during presentations and screen sharing becomes unstable.",
                        "alicia.customer@helpdesk.local",
                        TicketPriority.MEDIUM,
                        "tech@helpdesk.local",
                        SeedSpecs.TicketFinalState.CANCEL));
    }

    public static SeedSpecs.CommentSpec comment() {
        return new SeedSpecs.CommentSpec(
                "Printer offline in finance office",
                "bruno.finance@helpdesk.local",
                "I restarted the printer and the queue is still blocked. Finance needs this cleared before invoices go out.");
    }

    private DevSeedData() {}
}
