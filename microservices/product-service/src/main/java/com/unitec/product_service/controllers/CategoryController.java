package com.unitec.product_service.controllers;

import com.unitec.product_service.dto.CategoryDTO;
import com.unitec.product_service.dto.CategoryResponseDTO;
import com.unitec.product_service.dto.CategoryUpdateDTO;
import com.unitec.product_service.services.CategoryService;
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
@RequestMapping("/categories")
@Tag(name = "Categorías", description = "Controlador para gestión de categorías de productos")
public class CategoryController {

    private final Logger logger = LoggerFactory.getLogger(CategoryController.class);

    @Autowired
    private CategoryService service;

    @Operation(summary = "Listar todas las categorías")
    @GetMapping
    public ResponseEntity<List<CategoryResponseDTO>> list() {
        logger.info("Obteniendo todas las categorías");
        List<CategoryResponseDTO> categories = service.findAll();
        return ResponseEntity.ok(categories);
    }

    @Operation(summary = "Obtener categoría por ID")
    @GetMapping("/{id}")
    public ResponseEntity<CategoryResponseDTO> findById(@PathVariable Long id) {
        logger.info("Obteniendo categoría con id: {}", id);
        CategoryResponseDTO category = service.findById(id);
        return ResponseEntity.ok(category);
    }

    @Operation(summary = "Crear nueva categoría")
    @PostMapping
    public ResponseEntity<CategoryResponseDTO> create(@Valid @RequestBody CategoryDTO categoryDTO) {
        logger.info("Creando categoría: {}", categoryDTO.getName());
        CategoryResponseDTO createdCategory = service.save(categoryDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdCategory);
    }

    @Operation(summary = "Actualizar categoría existente")
    @PutMapping("/{id}")
    public ResponseEntity<CategoryResponseDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody CategoryUpdateDTO categoryUpdateDTO) {
        logger.info("Actualizando categoría con id: {}", id);
        CategoryResponseDTO updatedCategory = service.update(id, categoryUpdateDTO);
        return ResponseEntity.ok(updatedCategory);
    }

    @Operation(summary = "Eliminar categoría por ID")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logger.info("Eliminando categoría con id: {}", id);
        service.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
