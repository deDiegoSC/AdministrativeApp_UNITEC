package com.unitec.cita_service.dto;

import com.unitec.cita_service.entities.ECitaStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Future;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class EmployeeCitaUpdateRequest {

    @DecimalMin(value = "0.01", message = "El precio debe ser mayor a 0")
    private Double price;

    @Future(message = "La fecha de inicio debe ser futura")
    private LocalDateTime startDate;

    @Future(message = "La fecha de fin debe ser futura")
    private LocalDateTime endDate;

    private ECitaStatus status;
}
