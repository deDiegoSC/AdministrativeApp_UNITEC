package com.unitec.order_service.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "plans")
@Data
@NoArgsConstructor
public class Plan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name; // "Plano de Ubicación", "Plano Perimétrico", etc.

    @Column(nullable = false)
    private Double price; // Precio en soles (S/)

    @Column(nullable = false)
    private Integer daysRequired; // Tiempo de elaboración en días

    @Column(length = 500)
    private String description;
}
