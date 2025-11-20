package com.unitec.order_service.entities;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "order_requests")
@Data
@NoArgsConstructor
public class OrderRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long idOrder;

    @Column(nullable = false)
    private Long clientId;

    @Column(nullable = false, length = 200)
    private String direction;

    @Column(nullable = false, length = 100)
    private String ownerName;

    @Column(nullable = false, length = 200)
    private String ubication;

    @Column(nullable = false, length = 5)
    private String paymentCode;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EOrderStatus status;

    @Column(nullable = false, updatable = false)
    private LocalDateTime requestDate; // Fecha de creación del pedido

    private LocalDateTime paidDate; // Fecha de pago (cuando cambia a PAID)

    private LocalDateTime estimatedDeliveryDate; // Fecha estimada de entrega (paidDate + duration)

    private LocalDateTime completedDate; // Fecha de completado

    @PrePersist
    protected void onCreate() {
        requestDate = LocalDateTime.now();
        if (status == null) {
            status = EOrderStatus.IN_REVIEW;
        }
    }
}
