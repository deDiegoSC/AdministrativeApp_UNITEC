package com.unitec.sales_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import lombok.Data;

@Data
public class SalesDTO {

    @NotNull(message = "El total de venta es requerido")
    @Positive(message = "El total debe ser mayor a 0")
    private Double totalVenta;

    @NotNull(message = "El ID del cliente es requerido")
    private Long clientId;

    @NotBlank(message = "El origen es requerido")
    @Pattern(regexp = "^(order|invoice)$", message = "El origen debe ser 'order' o 'invoice'")
    private String origen;

    @NotNull(message = "El ID externo es requerido")
    private Long idExterna;
}
