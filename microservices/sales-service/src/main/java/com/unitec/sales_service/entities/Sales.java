package com.unitec.sales_service.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "sales")
@Data
@NoArgsConstructor
public class Sales {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Double totalVenta;

    @Column(nullable = false)
    private LocalDateTime fecha;

    @Column(nullable = false)
    private Long clientId;

    @Column(nullable = false, length = 10)
    private String origen; // "order" o "invoice"

    @Column(nullable = false)
    private Long idExterna; // ID del order o invoice

    @PrePersist
    protected void onCreate() {
        if (fecha == null) {
            fecha = LocalDateTime.now();
        }
    }
}
