package com.unitec.product_service.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import lombok.Data;

@Data
public class ImpressionUpdateDTO {

    @Min(value = 1, message = "La cantidad debe ser al menos 1")
    private Integer quantity;

    @DecimalMin(value = "0.01", message = "El precio B/N debe ser mayor a 0")
    private Double priceBlackWhite;

    @DecimalMin(value = "0.01", message = "El precio color debe ser mayor a 0")
    private Double priceColor;

    private Boolean active;
}
