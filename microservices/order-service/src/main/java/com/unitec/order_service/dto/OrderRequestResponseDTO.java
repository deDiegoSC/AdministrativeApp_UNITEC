package com.unitec.order_service.dto;

import com.unitec.order_service.entities.EOrderStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class OrderRequestResponseDTO {

    private Long id;
    private Long idOrder;
    private Long clientId;
    private String direction;
    private String ownerName;
    private String ubication;
    private String paymentCode;
    private EOrderStatus status;
    private LocalDateTime requestDate;
    private LocalDateTime paidDate;
    private LocalDateTime estimatedDeliveryDate;
    private LocalDateTime completedDate;

    // Datos del Order
    private String orderName; // Nombre del Order
    private Double price;
    private Integer duration;
}
