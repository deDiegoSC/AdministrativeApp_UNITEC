package com.unitec.cita_service.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "citas")
@Data
@NoArgsConstructor
public class Cita {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long clientId;

    @Column(nullable = false)
    private String clientName;

    @Column(nullable = false)
    private String clientEmail;

    @Column(nullable = false)
    private String clientPhone;

    @Column(nullable = false)
    private String location;

    @Column(nullable = false, length = 500)
    private String details;

    @Column(nullable = false)
    private LocalDateTime requestedDate;

    private LocalDateTime startDate;
    private LocalDateTime endDate;
    private Double price;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ECitaStatus status;

    private String paymentCode;
}
