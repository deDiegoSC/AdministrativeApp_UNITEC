package com.unitec.cita_service.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.Data;

@Data
public class ClientPaymentRequest {

    @NotBlank(message = "El código de pago es requerido")
    @Pattern(regexp = "^[A-Z0-9]{6,20}$",
            message = "El código de pago debe tener entre 6 y 20 caracteres alfanuméricos")
    private String paymentCode;
}
