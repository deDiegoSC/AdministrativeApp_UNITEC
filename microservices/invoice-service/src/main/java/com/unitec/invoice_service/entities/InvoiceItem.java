package com.unitec.invoice_service.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "invoice_items")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InvoiceItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Relación con la boleta
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "invoice_id", nullable = false)
    private Invoice invoice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private ItemType itemType;

    // Referencias al product-service
    private Long productId;     // si itemType = PRODUCT
    private Long impressionId;  // si itemType = IMPRESSION

    // Snapshot de datos
    @Column(nullable = false, length = 200)
    private String description;

    @Column(nullable = false)
    private Integer quantity;

    @Column(nullable = false)
    private Double unitPrice;

    @Column(nullable = false)
    private Double subTotal;

    // Solo para impresiones
    @Enumerated(EnumType.STRING)
    private ImpressionColorType impressionColorType;

    // Precio custom cuando es a color
    private Double customColorPrice;
}
