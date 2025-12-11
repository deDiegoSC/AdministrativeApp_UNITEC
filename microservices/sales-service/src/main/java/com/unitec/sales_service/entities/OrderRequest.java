package com.unitec.sales_service.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "order_requests")
@Data
public class OrderRequest {
    @Id
    private Long id;

    @Column(name = "paid_date")
    private LocalDateTime paidDate;

    @Column(name = "id_order")
    private Long idOrder;

    // CORRECCIÓN: Eliminamos @Enumerated(EnumType.STRING)
    // Al ser String, JPA lo mapeará automáticamente al varchar/enum de la base de datos
    private String status;

    @OneToOne
    @JoinColumn(name = "id_order", referencedColumnName = "id", insertable = false, updatable = false)
    private Order orderDetails;
}