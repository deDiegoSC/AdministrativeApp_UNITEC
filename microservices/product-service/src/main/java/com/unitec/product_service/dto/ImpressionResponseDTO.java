package com.unitec.product_service.dto;

import com.unitec.product_service.entities.PrintFormat;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ImpressionResponseDTO {
    private Long id;
    private PrintFormat format;
    private Integer quantity;
    private Double priceBlackWhite;
    private Double priceColor;
    private Boolean active;
    private LocalDate createdAt;
}
