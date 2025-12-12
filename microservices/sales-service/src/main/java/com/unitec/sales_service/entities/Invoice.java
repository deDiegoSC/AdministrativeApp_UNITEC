package com.unitec.sales_service.entities;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "invoices")
@Data
public class Invoice {
    @Id
    private Long id;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    private Double total;
    
    // Omitimos otros campos no requeridos para el reporte
}