package com.unitec.invoice_service.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Data;
import java.util.List;

@Data
public class InvoiceRequestDTO {

    @NotNull(message = "El ID del cliente es requerido")
    private Long clientId;

    @NotBlank(message = "El nombre del cliente es requerido")
    @Size(min = 2, max = 150,
            message = "El nombre del cliente debe tener entre 2 y 150 caracteres")
    private String clientName;

    @NotBlank(message = "El DNI del cliente es requerido")
    @Size(min = 5, max = 20,
            message = "El DNI debe tener entre 5 y 20 caracteres")
    private String clientDni;

    @NotEmpty(message = "Debe haber al menos un ítem en la boleta")
    @Valid
    private List<InvoiceItemRequestDTO> items;
}
