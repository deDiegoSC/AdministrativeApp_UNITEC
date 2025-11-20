package com.unitec.user_service.entities;

import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import lombok.*;

import java.time.LocalDate;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(unique = true, nullable = false)
    private String dni;

    @Email
    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private Boolean enabled;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ERole role; // ✅ UN SOLO ROL por usuario

    @Column(nullable = false)
    private LocalDate dateC;

    private String phone;

    @PrePersist
    public void prePersist() {
        if (this.dateC == null) {
            this.dateC = LocalDate.now();
        }
        if (this.enabled == null) {
            this.enabled = true;
        }
        if (this.role == null) {
            this.role = ERole.USER;
        }
    }
}
