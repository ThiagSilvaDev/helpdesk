package com.thiagsilvadev.helpdesk.entity.user;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.thiagsilvadev.helpdesk.entity.AuditableEntity;
import com.thiagsilvadev.helpdesk.entity.DomainAssert;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class User extends AuditableEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    @JsonIgnore
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 50)
    private Roles role;

    @Column(nullable = false)
    private boolean active = true;

    protected User() {}

    private User(String name, String email, String password, Roles role) {
        this.name = DomainAssert.requireText(name, "Name");
        this.email = DomainAssert.requireText(email, "Email");
        this.password = DomainAssert.requireText(password, "Password");
        this.role = DomainAssert.requireNonNull(role, "Role");
    }

    public static User create(String name, String email, String password, Roles role) {
        return new User(name, email, password, role);
    }

    public void rename(String name) {
        this.name = DomainAssert.requireText(name, "Name");
    }

    public void changeRole(Roles role) {
        this.role = DomainAssert.requireNonNull(role, "Role");
    }

    public void changePassword(String password) {
        this.password = DomainAssert.requireText(password, "Password");
    }

    public void activate() {
        this.active = true;
    }

    public void deactivate() {
        this.active = false;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPassword() {
        return password;
    }

    public Roles getRole() {
        return role;
    }

    public boolean isActive() {
        return active;
    }
}
