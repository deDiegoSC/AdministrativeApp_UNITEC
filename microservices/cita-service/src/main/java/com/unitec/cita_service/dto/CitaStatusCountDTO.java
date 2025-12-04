package com.unitec.cita_service.dto;

import com.unitec.cita_service.entities.ECitaStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class CitaStatusCountDTO {
    private ECitaStatus status;
    private Long count;
}
