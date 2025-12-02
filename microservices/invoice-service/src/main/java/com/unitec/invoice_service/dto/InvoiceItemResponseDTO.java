package com.unitec.invoice_service.dto;

import com.unitec.invoice_service.entities.ItemType;
import com.unitec.invoice_service.entities.ImpressionColorType;
import lombok.*;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class InvoiceItemResponseDTO {
    private Long id;
    private ItemType itemType;
    private Long productId;
    private Long impressionId;
    private String description;
    private Integer quantity;
    private Double unitPrice;
    private Double subTotal;
    private ImpressionColorType impressionColorType;
    private Double customColorPrice;
}
