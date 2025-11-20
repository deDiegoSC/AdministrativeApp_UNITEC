package com.unitec.order_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class OrderRequestDTO {

    @NotNull(message = "El ID del order es requerido")
    private Long idOrder;

    @NotNull(message = "El ID del cliente es requerido")
    private Long clientId;

    @NotBlank(message = "La dirección es requerida")
    @Size(max = 200, message = "La dirección no puede exceder 200 caracteres")
    private String direction;

    @NotBlank(message = "El nombre del propietario es requerido")
    @Size(max = 100, message = "El nombre no puede exceder 100 caracteres")
    private String ownerName;

    @NotBlank(message = "La ubicación es requerida")
    @Size(max = 200, message = "La ubicación no puede exceder 200 caracteres")
    private String ubication;

    @NotBlank(message = "El código de pago es requerido")
    @Pattern(regexp = "^[0-9]{2,5}$",
            message = "El código de pago debe contener entre 2 y 5 dígitos numéricos")
    private String paymentCode;
}
