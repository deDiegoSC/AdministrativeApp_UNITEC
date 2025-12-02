package com.unitec.invoice_service.dto;

import com.unitec.invoice_service.entities.ItemType;
import com.unitec.invoice_service.entities.ImpressionColorType;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class InvoiceItemRequestDTO {

    @NotNull(message = "El tipo de ítem es requerido")
    private ItemType itemType;

    private Long productId;
    private Long impressionId;

    @NotNull(message = "La cantidad es requerida")
    @Min(value = 1, message = "La cantidad mínima es 1")
    private Integer quantity;

    // Solo para impresiones
    private ImpressionColorType impressionColorType;

    // Obligatorio cuando impressionColorType = COLOR
    @DecimalMin(value = "0.01",
            message = "El precio custom debe ser mayor a 0")
    private Double customColorPrice;
}
