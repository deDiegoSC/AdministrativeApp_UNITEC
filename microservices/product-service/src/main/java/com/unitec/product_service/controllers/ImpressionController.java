package com.unitec.product_service.controllers;

import com.unitec.product_service.dto.ImpressionDTO;
import com.unitec.product_service.dto.ImpressionResponseDTO;
import com.unitec.product_service.dto.ImpressionUpdateDTO;
import com.unitec.product_service.services.ImpressionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/impressions")
@Tag(name = "Impresiones", description = "Controlador para gestión de precios de impresiones")
public class ImpressionController {

    private final Logger logger = LoggerFactory.getLogger(ImpressionController.class);

    @Autowired
    private ImpressionService service;

    @Operation(summary = "Listar todas las impresiones")
    @GetMapping
    public ResponseEntity<List<ImpressionResponseDTO>> list() {
        logger.info("Obteniendo todas las impresiones");
        List<ImpressionResponseDTO> impressions = service.findAll();
        return ResponseEntity.ok(impressions);
    }

    @Operation(summary = "Obtener impresión por ID")
    @GetMapping("/{id}")
    public ResponseEntity<ImpressionResponseDTO> findById(@PathVariable Long id) {
        logger.info("Obteniendo impresión con id: {}", id);
        ImpressionResponseDTO impression = service.findById(id);
        return ResponseEntity.ok(impression);
    }

    @Operation(summary = "Crear nueva impresión")
    @PostMapping
    public ResponseEntity<ImpressionResponseDTO> create(@Valid @RequestBody ImpressionDTO impressionDTO) {
        logger.info("Creando impresión formato: {}", impressionDTO.getFormat());
        ImpressionResponseDTO createdImpression = service.save(impressionDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdImpression);
    }

    @Operation(summary = "Actualizar impresión existente")
    @PutMapping("/{id}")
    public ResponseEntity<ImpressionResponseDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody ImpressionUpdateDTO impressionUpdateDTO) {
        logger.info("Actualizando impresión con id: {}", id);
        ImpressionResponseDTO updatedImpression = service.update(id, impressionUpdateDTO);
        return ResponseEntity.ok(updatedImpression);
    }

    @Operation(summary = "Eliminar impresión por ID")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logger.info("Eliminando impresión con id: {}", id);
        service.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Listar impresiones activas")
    @GetMapping("/active")
    public ResponseEntity<List<ImpressionResponseDTO>> findActive() {
        logger.info("Obteniendo impresiones activas");
        List<ImpressionResponseDTO> impressions = service.findByActive(true);
        return ResponseEntity.ok(impressions);
    }

    @Operation(summary = "Obtener impresión por formato y cantidad")
    @GetMapping("/format/{format}/quantity/{quantity}")
    public ResponseEntity<ImpressionResponseDTO> findByFormatAndQuantity(
            @PathVariable String format,
            @PathVariable Integer quantity) {
        logger.info("Obteniendo impresión con formato: {} y cantidad: {}", format, quantity);
        ImpressionResponseDTO impression = service.findByFormatAndQuantity(format, quantity);
        return ResponseEntity.ok(impression);
    }
}
