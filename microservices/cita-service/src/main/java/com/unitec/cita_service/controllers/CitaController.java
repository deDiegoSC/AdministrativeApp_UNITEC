package com.unitec.cita_service.controllers;

import com.unitec.cita_service.dto.ClientCitaRequest;
import com.unitec.cita_service.dto.ClientPaymentRequest;
import com.unitec.cita_service.dto.EmployeeCitaUpdateRequest;
import com.unitec.cita_service.entities.Cita;
import com.unitec.cita_service.services.CitaService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping
public class CitaController {

    @Autowired
    private CitaService citaService;

    @PostMapping("/client")
    public ResponseEntity<Cita> createCita(@Valid @RequestBody ClientCitaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(citaService.createCitaByClient(request));
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<Cita>> getCitasByClient(@PathVariable Long clientId) {
        return ResponseEntity.ok(citaService.getCitasByClientId(clientId));
    }

    @PutMapping("/client/pay/{id}")
    public ResponseEntity<Cita> submitPayment(
            @PathVariable Long id,
            @Valid @RequestBody ClientPaymentRequest request) {
        return ResponseEntity.ok(citaService.submitPayment(id, request));
    }

    @PutMapping("/client/reject/{id}")
    public ResponseEntity<Cita> rejectCita(@PathVariable Long id) {
        return ResponseEntity.ok(citaService.rejectCitaByClient(id));
    }

    @GetMapping("/employee/all")
    public ResponseEntity<List<Cita>> getAllCitas() {
        return ResponseEntity.ok(citaService.getAllCitasForEmployee());
    }

    @PutMapping("/employee/update/{id}")
    public ResponseEntity<Cita> updateCita(
            @PathVariable Long id,
            @Valid @RequestBody EmployeeCitaUpdateRequest request) {
        return ResponseEntity.ok(citaService.updateCitaByEmployee(id, request));
    }
}
