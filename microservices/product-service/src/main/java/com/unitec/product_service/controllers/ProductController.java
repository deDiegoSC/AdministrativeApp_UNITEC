package com.unitec.product_service.controllers;

import com.unitec.product_service.dto.ProductDTO;
import com.unitec.product_service.dto.ProductResponseDTO;
import com.unitec.product_service.dto.ProductUpdateDTO;
import com.unitec.product_service.services.ProductService;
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
@Tag(name = "Productos", description = "Controlador para gestión de productos")
public class ProductController {

    private final Logger logger = LoggerFactory.getLogger(ProductController.class);

    @Autowired
    private ProductService service;

    @Operation(summary = "Listar todos los productos")
    @GetMapping
    public ResponseEntity<List<ProductResponseDTO>> list(
            @RequestHeader(name = "message-request", required = false) String message) {
        logger.info("Obteniendo todos los productos");
        logger.info("Mensaje del API Gateway: {}", message);
        List<ProductResponseDTO> products = service.findAll();
        return ResponseEntity.ok(products);
    }

    @Operation(summary = "Actualizar stock de producto")
    @PutMapping("/{id}/stock")
    public ResponseEntity<Void> updateStock(
            @PathVariable Long id,
            @RequestParam Integer quantity) {
        logger.info("Actualizando stock del producto {} en {}", id, quantity);
        service.updateStock(id, quantity);
        return ResponseEntity.ok().build();
    }


    @Operation(summary = "Obtener producto por ID")
    @GetMapping("/{id}")
    public ResponseEntity<ProductResponseDTO> findById(@PathVariable Long id) {
        logger.info("Obteniendo producto con id: {}", id);
        ProductResponseDTO product = service.findById(id);
        return ResponseEntity.ok(product);
    }

    @Operation(summary = "Crear nuevo producto")
    @PostMapping
    public ResponseEntity<ProductResponseDTO> create(@Valid @RequestBody ProductDTO productDTO) {
        logger.info("Creando producto: {}", productDTO.getName());
        ProductResponseDTO createdProduct = service.save(productDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdProduct);
    }

    @Operation(summary = "Actualizar producto existente")
    @PutMapping("/{id}")
    public ResponseEntity<ProductResponseDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody ProductUpdateDTO productUpdateDTO) {
        logger.info("Actualizando producto con id: {}", id);
        ProductResponseDTO updatedProduct = service.update(id, productUpdateDTO);
        return ResponseEntity.ok(updatedProduct);
    }

    @Operation(summary = "Eliminar producto por ID")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logger.info("Eliminando producto con id: {}", id);
        service.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
