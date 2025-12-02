package com.unitec.product_service.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Entity
@Table(name = "impressions",
        uniqueConstraints = @UniqueConstraint(columnNames = {"format", "quantity"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Impression {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PrintFormat format;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false)
    private Double priceBlackWhite; // ← Cambiado de priceBN

    @Column(nullable = false)
    private Double priceColor;

    @Column(nullable = false)
    private Boolean active;

    @Column(nullable = false, updatable = false)
    private LocalDate createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDate.now();
        if (active == null) {
            active = true;
        }
    }
}
