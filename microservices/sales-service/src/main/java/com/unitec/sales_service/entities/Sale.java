package com.unitec.sales_service.entities;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "sales_unitec") // La tabla final
@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class Sale {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime date; // Fecha (paid_date o created_at)

    private Long idExterna; // ID original de la orden o factura

    private String origen; // "invoice" o "order"

    private Double totalVenta; // Monto o Precio
}