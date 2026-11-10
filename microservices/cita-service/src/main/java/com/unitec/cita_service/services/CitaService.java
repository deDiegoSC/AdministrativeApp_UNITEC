package com.unitec.cita_service.services;

import com.unitec.cita_service.dto.*;
import com.unitec.cita_service.entities.Cita;
import com.unitec.cita_service.entities.ECitaStatus;
import com.unitec.cita_service.repositories.CitaRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
public class CitaService {

    @Autowired
    private CitaRepository citaRepository;

    public List<Cita> getAllCitasForEmployee() {
        return citaRepository.findAllFilteredAndOrdered(null, null, null);
    }

    public List<Cita> getFilteredCitasForEmployee(ECitaStatus status, LocalDateTime startDate, LocalDateTime endDate) {
        return citaRepository.findAllFilteredAndOrdered(status, startDate, endDate);
    }

    @Transactional
    public Cita updateCitaByEmployee(Long id, EmployeeCitaUpdateRequest request) {
        Cita cita = findCitaById(id);

        // Validar y actualizar fechas
        if (request.getStartDate() != null && request.getEndDate() != null) {
            validateDateRange(request.getStartDate(), request.getEndDate());
            checkTimeAvailability(request.getStartDate(), request.getEndDate(), id);
            cita.setStartDate(request.getStartDate());
            cita.setEndDate(request.getEndDate());
        } else if (request.getStartDate() != null || request.getEndDate() != null) {
            throw new IllegalArgumentException(
                    "Debe proporcionar tanto la fecha de inicio como la de fin");
        }

        // Actualizar precio solo si se proporciona
        if (request.getPrice() != null) {
            cita.setPrice(request.getPrice());
        }

        // Validar y actualizar estado
        if (request.getStatus() != null) {
            validateStatusTransition(cita.getStatus(), request.getStatus());

            // Si se aprueba la cita, validar que tenga precio y fechas
            if (request.getStatus() == ECitaStatus.APPROVED) {
                if (cita.getPrice() == null || cita.getStartDate() == null || cita.getEndDate() == null) {
                    throw new IllegalStateException(
                            "Para aprobar una cita debe definir precio, fecha de inicio y fecha de fin");
                }
            }
            cita.setStatus(request.getStatus());
        }

        return citaRepository.save(cita);
    }

    @Transactional
    public Cita createCitaByClient(ClientCitaRequest request) {
        Cita cita = new Cita();
        cita.setClientId(request.getClientId());
        cita.setClientName(request.getClientName());
        cita.setClientEmail(request.getClientEmail());
        cita.setClientPhone(request.getClientPhone());
        cita.setLocation(request.getLocation());
        cita.setDetails(request.getDetails());
        cita.setRequestedDate(request.getRequestedDate());
        cita.setStatus(ECitaStatus.IN_REVIEW);

        return citaRepository.save(cita);
    }

    public List<Cita> getCitasByClientId(Long clientId) {
        return citaRepository.findByClientId(clientId);
    }

    @Transactional
    public Cita submitPayment(Long id, ClientPaymentRequest request) {
        Cita cita = findCitaById(id);

        if (cita.getStatus() != ECitaStatus.APPROVED) {
            throw new IllegalStateException(
                    "Solo se puede pagar una cita APROBADA. Estado actual: " + cita.getStatus());
        }

        cita.setPaymentCode(request.getPaymentCode());
        return citaRepository.save(cita);
    }

    @Transactional
    public Cita rejectCitaByClient(Long id) {
        Cita cita = findCitaById(id);

        if (cita.getStatus() != ECitaStatus.IN_REVIEW && cita.getStatus() != ECitaStatus.APPROVED) {
            throw new IllegalStateException(
                    "No se puede rechazar una cita con estado: " + cita.getStatus());
        }

        cita.setStatus(ECitaStatus.REJECTED);
        return citaRepository.save(cita);
    }

    // --- MÉTODOS PRIVADOS DE VALIDACIÓN ---

    private Cita findCitaById(Long id) {
        return citaRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Cita no encontrada con id: " + id));
    }

    public List<Cita> getCitasByClientEmail(String email) {
        return citaRepository.findByClientEmail(email);
    }

    private void validateDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate.isAfter(endDate) || startDate.isEqual(endDate)) {
            throw new IllegalArgumentException(
                    "La fecha de inicio debe ser anterior a la fecha de fin");
        }
    }

    private void checkTimeAvailability(LocalDateTime startDate, LocalDateTime endDate, Long excludeId) {
        List<Cita> overlapping = citaRepository.findOverlappingCitas(startDate, endDate, excludeId);

        if (!overlapping.isEmpty()) {
            throw new IllegalStateException(
                    "Conflicto de horario. Ya existe una cita en el rango: " +
                            startDate + " - " + endDate);
        }
    }

    private void validateStatusTransition(ECitaStatus currentStatus, ECitaStatus newStatus) {
        boolean validTransition = switch (currentStatus) {
            case IN_REVIEW -> newStatus == ECitaStatus.APPROVED || newStatus == ECitaStatus.REJECTED;
            case APPROVED -> newStatus == ECitaStatus.PAID || newStatus == ECitaStatus.REJECTED;
            case PAID -> newStatus == ECitaStatus.COMPLETED;
            case COMPLETED, REJECTED -> false;
        };

        if (!validTransition) {
            throw new IllegalStateException(
                    "Transición de estado inválida: " + currentStatus + " -> " + newStatus);
        }
    }

    //METODO PARA OBTENER CANTIDAD POR EL ESTADO
    public long getCountByStatus(ECitaStatus status) {
        return citaRepository.countByStatus(status);
    }

    //CONTAR TODAS LAS CITAS CON IN_REVIEW, APPROVED, PAID
    public long getCountOfActiveCitas() {
        List<ECitaStatus> activeStatuses = Arrays.asList(
                ECitaStatus.IN_REVIEW,
                ECitaStatus.APPROVED,
                ECitaStatus.PAID
        );
        return citaRepository.countByStatusIn(activeStatuses);
    }

    @Transactional
    public Cita updateCitaDetails(Long id, ClientCitaUpdateRequest request) {
        Cita cita = findCitaById(id);

        if (cita.getStatus() != ECitaStatus.IN_REVIEW) {
            throw new IllegalStateException("Solo se pueden editar citas 'IN_REVIEW'.");
        }

        if (request.getClientName() != null) {
            cita.setClientName(request.getClientName());
        }

        if (request.getClientEmail() != null) {
            cita.setClientEmail(request.getClientEmail());
        }

        if (request.getClientPhone() != null) {
            cita.setClientPhone(request.getClientPhone());
        }

        if (request.getLocation() != null) {
            cita.setLocation(request.getLocation());
        }

        if (request.getDetails() != null) {
            cita.setDetails(request.getDetails());
        }

        if (request.getRequestedDate() != null) {
            cita.setRequestedDate(request.getRequestedDate());
        }

        return citaRepository.save(cita);
    }
}
