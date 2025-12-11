package com.unitec.sales_service.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class SalesResponseDTO {
    
    private Long id;
    private Double totalVenta;
    private LocalDateTime fecha;
    private Long clientId;
    private String origen;
    private Long idExterna;
}
