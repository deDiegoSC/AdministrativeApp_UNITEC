package com.unitec.cita_service.dto;

import jakarta.validation.constraints.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ClientCitaUpdateRequest {

    @Size(min = 2, max = 100, message = "El nombre debe tener entre 2 y 100 caracteres")
    private String clientName;

    @Email(message = "El formato del email es inválido")
    private String clientEmail;

    @Pattern(regexp = "^\\+?[0-9]{8,15}$", message = "Formato de teléfono inválido")
    private String clientPhone;

    @Size(max = 200, message = "La ubicación no puede exceder 200 caracteres")
    private String location;

    @Size(min = 10, max = 500, message = "Los detalles deben tener entre 10 y 500 caracteres")
    private String details;

    @Future(message = "La fecha solicitada debe ser futura")
    private LocalDateTime requestedDate;
}