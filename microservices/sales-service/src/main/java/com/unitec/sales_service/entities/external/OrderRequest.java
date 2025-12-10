package com.unitec.sales_service.entities.external;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "order_requests")
@Data
public class OrderRequest {

    @Id
    private Long id;
    
    @Column(name = "client_id")
    private Long clientId;
    
    @Enumerated(EnumType.STRING)
    private OrderStatus status;
    
    @Column(name = "completed_date")
    private LocalDateTime completedDate;
    
    // ✅ ELIMINADOS: idOrder, requestDate, paidDate, direction, 
    //    ubication, ownerName, paymentCode, estimatedDeliveryDate
    
    public enum OrderStatus {
        PENDING,
        COMPLETED,
        CANCELLED
    }
}
