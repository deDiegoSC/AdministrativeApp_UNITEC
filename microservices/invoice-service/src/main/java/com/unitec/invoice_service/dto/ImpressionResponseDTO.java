package com.unitec.invoice_service.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ImpressionResponseDTO {
    private Long id;
    private String format;
    private Integer quantity;
    private Double priceBlackWhite;
    private Double priceColor;
    private Boolean active;
}
