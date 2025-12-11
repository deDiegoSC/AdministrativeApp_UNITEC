package com.unitec.sales_service.entities.external;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "invoices")
@Data
public class Invoice {

    @Id
    private Long id;
    
    @Column(name = "client_id")
    private Long clientId;
    
    private Double total;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    // ✅ ELIMINADOS: clientDni, clientName (no los usas)
}
