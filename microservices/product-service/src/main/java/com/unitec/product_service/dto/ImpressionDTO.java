package com.unitec.product_service.dto;

import com.unitec.product_service.entities.PrintFormat;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ImpressionDTO {
    
    @NotNull(message = "El formato es requerido")
    private PrintFormat format;

    @NotNull(message = "La cantidad es requerida")
    @Min(value = 1, message = "La cantidad debe ser al menos 1")
    private Integer quantity;

    @NotNull(message = "El precio blanco y negro es requerido")
    @DecimalMin(value = "0.01", message = "El precio B/N debe ser mayor a 0")
    private Double priceBlackWhite;

    @NotNull(message = "El precio a color es requerido")
    @DecimalMin(value = "0.01", message = "El precio color debe ser mayor a 0")
    private Double priceColor;

    private Boolean active;
}
