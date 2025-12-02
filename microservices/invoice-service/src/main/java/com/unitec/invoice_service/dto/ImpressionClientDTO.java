package com.unitec.invoice_service.dto;

import lombok.Data;

@Data
public class ImpressionClientDTO {
    private Long id;
    private String format;        // "A4", "A3", etc.
    private Integer quantity;
    private Double priceBlackWhite;
    private Double priceColor;
    private Boolean active;
}


