package com.unitec.cita_service.entities;

public enum ECitaStatus {
    IN_REVIEW,  // Solicitado por el cliente, en espera de revisión
    APPROVED,   // Aprobado por el empleado, precio y fecha definidos
    PAID,       // Pagado por el cliente
    COMPLETED,  // Trabajo completado
    REJECTED    // Rechazado (por cliente o empleado)
}