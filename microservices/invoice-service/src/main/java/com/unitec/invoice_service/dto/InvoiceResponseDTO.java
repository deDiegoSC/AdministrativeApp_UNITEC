package com.unitec.invoice_service.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class InvoiceResponseDTO {
    private Long id;
    private Long clientId;
    private String clientName;
    private String clientDni;
    private LocalDateTime createdAt;
    private Double total;
    private List<InvoiceItemResponseDTO> items;
}
