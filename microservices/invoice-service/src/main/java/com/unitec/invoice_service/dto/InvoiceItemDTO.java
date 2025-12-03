package com.unitec.invoice_service.dto;

import com.unitec.invoice_service.entities.ItemType;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class InvoiceItemDTO {

    @NotNull(message = "El ID del producto es requerido")
    private Long productId;

    @NotNull(message = "La cantidad es requerida")
    @Min(value = 1, message = "La cantidad debe ser al menos 1")
    private Integer quantity;

    @NotNull(message = "El tipo de item es requerido")
    private ItemType itemType;

    // Para impresiones
    private String printFormat; // A4, A3, A2, A1, A0

    private String printType; // B/N o COLOR

    // Precio personalizado para impresiones a COLOR (opcional)
    @DecimalMin(value = "0.01", message = "El precio debe ser mayor a 0")
    private Double customPrice;
}
