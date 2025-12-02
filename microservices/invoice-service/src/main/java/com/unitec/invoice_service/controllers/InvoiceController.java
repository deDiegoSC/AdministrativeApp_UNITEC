package com.unitec.invoice_service.controllers;

import com.unitec.invoice_service.dto.InvoiceRequestDTO;
import com.unitec.invoice_service.dto.InvoiceResponseDTO;
import com.unitec.invoice_service.services.InvoiceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@Tag(name = "Boletas", description = "Controlador para gestión de boletas")
public class InvoiceController {

    private final Logger logger = LoggerFactory.getLogger(InvoiceController.class);

    @Autowired
    private InvoiceService service;

    @Operation(summary = "Crear nueva boleta")
    @PostMapping
    public ResponseEntity<InvoiceResponseDTO> create(
            @Valid @RequestBody InvoiceRequestDTO request) {
        logger.info("Creando boleta para cliente: {}", request.getClientName());
        InvoiceResponseDTO created = service.create(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @Operation(summary = "Obtener boleta por ID")
    @GetMapping("/{id}")
    public ResponseEntity<InvoiceResponseDTO> findById(@PathVariable Long id) {
        logger.info("Obteniendo boleta con id: {}", id);
        InvoiceResponseDTO invoice = service.findById(id);
        return ResponseEntity.ok(invoice);
    }
}
