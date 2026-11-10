package com.unitec.cita_service.controllers;

import com.unitec.cita_service.dto.*;
import com.unitec.cita_service.entities.Cita;
import com.unitec.cita_service.entities.ECitaStatus;
import com.unitec.cita_service.services.CitaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@Tag(name = "Citas", description = "Controlador para gestión de Citas")
public class CitaController {

    @Autowired
    private CitaService citaService;

    @Operation(summary = "Sirve para crear nuevas citas")
    @PostMapping("/client")
    public ResponseEntity<Cita> createCita(@Valid @RequestBody ClientCitaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(citaService.createCitaByClient(request));
    }

    @Operation(summary = "Obtener las citas en base al id del cliente")
    @GetMapping("/client/id/{clientId}")
    public ResponseEntity<List<Cita>> getCitasByClient(@PathVariable Long clientId) {
        return ResponseEntity.ok(citaService.getCitasByClientId(clientId));
    }

    @Operation(summary = "Obtener las citas en base al email del cliente")
    @GetMapping("/client/{email}")
    public ResponseEntity<List<Cita>> getCitasByEmail(@PathVariable String email) {
        return ResponseEntity.ok(citaService.getCitasByClientEmail(email));
    }

    @Operation(summary = "Actualiza la cita para que el cliente acceda su codig ode pago en yape")
    @PutMapping("/client/pay/{id}")
    public ResponseEntity<Cita> submitPayment(
            @PathVariable Long id,
            @Valid @RequestBody ClientPaymentRequest request) {
        return ResponseEntity.ok(citaService.submitPayment(id, request));
    }

    @Operation(summary = "Se actualiza el status de la cita a REJECTED por el id de cita")
    @PutMapping("/client/reject/{id}")
    public ResponseEntity<Cita> rejectCita(@PathVariable Long id) {
        return ResponseEntity.ok(citaService.rejectCitaByClient(id));
    }

    @Operation(summary = "Sirve para listar y filtrar citas ordenadas por prioridad de estado (IN_REVIEW, APPROVED, PAID, COMPLETED, REJECTED)")
    @GetMapping("/employee/all")
    public ResponseEntity<List<Cita>> getAllCitas(
            @RequestParam(required = false) ECitaStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate
    ) {
        return ResponseEntity.ok(citaService.getFilteredCitasForEmployee(status, startDate, endDate));
    }

    @Operation(summary = "Sirve para actualizar la cita a cualquier estado")
    @PutMapping("/employee/update/{id}")
    public ResponseEntity<Cita> updateCita(
            @PathVariable Long id,
            @Valid @RequestBody EmployeeCitaUpdateRequest request) {
        return ResponseEntity.ok(citaService.updateCitaByEmployee(id, request));
    }

    @Operation(summary = "Sirve para obtener la cantidad por estado")
    @GetMapping("/employee/count/{status}")
    public ResponseEntity<Long> getCountByStatus(@PathVariable ECitaStatus status) {
        return ResponseEntity.ok(citaService.getCountByStatus(status));
    }

    @Operation(summary = "Obtener cantidad de citas pendientes (IN_REVIEW, APPROVED, PAID)")
    @GetMapping("/employee/count/pending")
    public ResponseEntity<Long> getActiveCount() {
        return ResponseEntity.ok(citaService.getCountOfActiveCitas());
    }

    @Operation(summary = "Actualización parcial de la cita (envía solo lo que quieras cambiar)")
    @PatchMapping("/edit/{id}")
    public ResponseEntity<Cita> updateCitaDetails(
            @PathVariable Long id,
            @Valid @RequestBody ClientCitaUpdateRequest request) {
        return ResponseEntity.ok(citaService.updateCitaDetails(id, request));
    }
}
