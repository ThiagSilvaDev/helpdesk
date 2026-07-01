package com.thiagsilvadev.helpdesk.seeder;

import com.thiagsilvadev.helpdesk.entity.notification.Notification;
import com.thiagsilvadev.helpdesk.entity.notification.NotificationType;
import com.thiagsilvadev.helpdesk.entity.ticket.Ticket;
import com.thiagsilvadev.helpdesk.entity.ticket.TicketComment;
import com.thiagsilvadev.helpdesk.entity.user.Roles;
import com.thiagsilvadev.helpdesk.entity.user.User;
import com.thiagsilvadev.helpdesk.repository.NotificationRepository;
import com.thiagsilvadev.helpdesk.repository.TicketCommentRepository;
import com.thiagsilvadev.helpdesk.repository.TicketRepository;
import com.thiagsilvadev.helpdesk.repository.UserRepository;
import java.nio.charset.StandardCharsets;
import java.time.Clock;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@Profile("dev")
public class DevAdminSeederConfig {

    private static final Logger log = LoggerFactory.getLogger(DevAdminSeederConfig.class);

    @Bean
    CommandLineRunner devAdminSeeder(
            UserRepository userRepository,
            TicketRepository ticketRepository,
            TicketCommentRepository ticketCommentRepository,
            NotificationRepository notificationRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.dev-admin.name}") String adminName,
            @Value("${app.dev-admin.email}") String adminEmail,
            @Value("${app.dev-admin.password}") String adminPassword,
            @Value("${app.dev-user.name}") String userName,
            @Value("${app.dev-user.email}") String userEmail,
            @Value("${app.dev-user.password}") String userPassword,
            @Value("${app.dev-tech.name}") String technicianName,
            @Value("${app.dev-tech.email}") String technicianEmail,
            @Value("${app.dev-tech.password}") String technicianPassword,
            Clock clock) {
        return args -> {
            Map<String, User> usersByEmail = seedUsers(
                    userRepository,
                    passwordEncoder,
                    adminName,
                    adminEmail,
                    adminPassword,
                    userName,
                    userEmail,
                    userPassword,
                    technicianName,
                    technicianEmail,
                    technicianPassword);

            Map<String, Ticket> ticketsByTitle = seedTickets(ticketRepository, usersByEmail, clock);
            seedCommentsAndNotifications(ticketCommentRepository, notificationRepository, ticketsByTitle, usersByEmail);
        };
    }

    private Map<String, User> seedUsers(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            String adminName,
            String adminEmail,
            String adminPassword,
            String userName,
            String userEmail,
            String userPassword,
            String technicianName,
            String technicianEmail,
            String technicianPassword) {
        var configUsers = List.of(
                new SeedSpecs.UserSpec(adminName, adminEmail, adminPassword, Roles.ROLE_ADMIN, true),
                new SeedSpecs.UserSpec(userName, userEmail, userPassword, Roles.ROLE_USER, true),
                new SeedSpecs.UserSpec(
                        technicianName, technicianEmail, technicianPassword, Roles.ROLE_TECHNICIAN, true));

        List<SeedSpecs.UserSpec> usersToSeed = new java.util.ArrayList<>(configUsers);
        usersToSeed.addAll(DevSeedData.extraUsers());

        Map<String, User> usersByEmail = new HashMap<>();
        for (SeedSpecs.UserSpec spec : usersToSeed) {
            User user = userRepository.findByEmail(spec.email()).orElseGet(() -> {
                log.info("Seeding development user {}", spec.email());
                User newUser =
                        new User(spec.name(), spec.email(), passwordEncoder.encode(spec.password()), spec.role());
                if (!spec.active()) {
                    newUser.deactivate();
                }
                return userRepository.save(newUser);
            });
            usersByEmail.put(user.getEmail(), user);
        }

        return usersByEmail;
    }

    private Map<String, Ticket> seedTickets(
            TicketRepository ticketRepository, Map<String, User> usersByEmail, Clock clock) {
        List<Ticket> existingTickets = ticketRepository.findAll();
        Set<String> existingTitles =
                existingTickets.stream().map(Ticket::getTitle).collect(Collectors.toSet());
        Map<String, Ticket> ticketsByTitle = existingTickets.stream()
                .collect(Collectors.toMap(Ticket::getTitle, ticket -> ticket, (first, ignored) -> first));

        for (SeedSpecs.TicketSpec spec : DevSeedData.tickets()) {
            if (existingTitles.contains(spec.title())) {
                continue;
            }

            User client = usersByEmail.get(spec.clientEmail());
            Ticket ticket = new Ticket(spec.title(), spec.description(), client, spec.priority());

            if (spec.technicianEmail() != null) {
                ticket.assignTechnician(usersByEmail.get(spec.technicianEmail()));
            }

            if (spec.finalState() == SeedSpecs.TicketFinalState.CLOSE) {
                ticket.closeTicket(clock.instant());
            } else if (spec.finalState() == SeedSpecs.TicketFinalState.CANCEL) {
                ticket.cancelTicket();
            }

            Ticket savedTicket = ticketRepository.save(ticket);
            ticketsByTitle.put(savedTicket.getTitle(), savedTicket);
            log.info("Seeding development ticket {}", spec.title());
        }

        return ticketsByTitle;
    }

    private void seedCommentsAndNotifications(
            TicketCommentRepository ticketCommentRepository,
            NotificationRepository notificationRepository,
            Map<String, Ticket> ticketsByTitle,
            Map<String, User> usersByEmail) {
        SeedSpecs.CommentSpec commentSpec = DevSeedData.comment();

        Ticket ticket = ticketsByTitle.get(commentSpec.ticketTitle());
        User author = usersByEmail.get(commentSpec.authorEmail());

        TicketComment comment = ticketCommentRepository.findByTicketId(ticket.getId(), Pageable.unpaged()).stream()
                .filter(existingComment -> existingComment.getContent().equals(commentSpec.content()))
                .findFirst()
                .orElseGet(() -> {
                    log.info("Seeding development comment for ticket {}", commentSpec.ticketTitle());
                    return ticketCommentRepository.save(new TicketComment(ticket, author, commentSpec.content()));
                });

        UUID sourceEventId =
                UUID.nameUUIDFromBytes(("dev-seed:notification:ticket-comment-created:" + commentSpec.ticketTitle())
                        .getBytes(StandardCharsets.UTF_8));

        if (notificationRepository.existsBySourceEventId(sourceEventId)) {
            return;
        }

        User recipient =
                ticket.getTechnician() != null ? ticket.getTechnician() : usersByEmail.get("tech@helpdesk.local");
        notificationRepository.save(new Notification(
                recipient,
                NotificationType.TICKET_COMMENT_CREATED,
                "New ticket comment",
                author.getName() + " commented on \"" + ticket.getTitle() + "\".",
                ticket.getId(),
                comment.getId(),
                author.getId(),
                sourceEventId));
        log.info("Seeding development notification for ticket {}", commentSpec.ticketTitle());
    }
}
