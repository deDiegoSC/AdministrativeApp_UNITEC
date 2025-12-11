package com.unitec.order_service.controllers;

import com.unitec.order_service.dto.OrderDTO;
import com.unitec.order_service.entities.Order;
import com.unitec.order_service.services.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@Tag(
        name = "Orders",
        description = "API para gestión de pedidos especiales. Permite crear, obtener, actualizar y eliminar pedidos."
)
public class OrderController {

    @Autowired
    private OrderService orderService;

    @Operation(
            summary = "Obtener todos los pedidos especiales",
            description = "Recupera la lista completa de todos los pedidos especiales disponibles en el sistema"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Lista de pedidos obtenida exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = Order.class),
                            examples = @ExampleObject(
                                    name = "Lista de pedidos",
                                    value = "[{\"id\": 1, \"name\": \"Plan Premium\", \"price\": 99.99, \"duration\": 30}]"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Error interno del servidor"
            )
    })
    @GetMapping
    public ResponseEntity<List<Order>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @Operation(
            summary = "Obtener pedido por ID",
            description = "Recupera un pedido especial específico mediante su identificador único"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Pedido encontrado y retornado exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = Order.class),
                            examples = @ExampleObject(
                                    name = "Ejemplo de pedido",
                                    value = "{\"id\": 1, \"name\": \"Plan Premium\", \"price\": 99.99, \"duration\": 30}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Pedido no encontrado con el ID especificado"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Error interno del servidor"
            )
    })
    @GetMapping("/{id}")
    public ResponseEntity<Order> getOrderById(
            @Parameter(
                    name = "id",
                    description = "ID único del pedido a obtener",
                    required = true,
                    example = "1"
            )
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(orderService.getOrderById(id));
    }

    @Operation(
            summary = "Crear nuevo pedido especial",
            description = "Crea un nuevo pedido especial con los datos proporcionados"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "201",
                    description = "Pedido creado exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = Order.class),
                            examples = @ExampleObject(
                                    name = "Pedido creado",
                                    value = "{\"id\": 1, \"name\": \"Plan Premium\", \"price\": 99.99, \"duration\": 30}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Datos inválidos o incompletos. Verifique que name tenga entre 3-100 caracteres, price > 0, duration >= 1"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Error interno del servidor"
            )
    })
    @PostMapping
    public ResponseEntity<Order> createOrder(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Datos requeridos para crear un nuevo pedido",
                    required = true,
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = OrderDTO.class),
                            examples = {
                                    @ExampleObject(
                                            name = "Ejemplo básico",
                                            summary = "Crear un plan básico",
                                            value = "{\"name\": \"Plan Básico\", \"price\": 49.99, \"duration\": 15}"
                                    ),
                                    @ExampleObject(
                                            name = "Ejemplo premium",
                                            summary = "Crear un plan premium",
                                            value = "{\"name\": \"Plan Premium\", \"price\": 99.99, \"duration\": 30}"
                                    ),
                                    @ExampleObject(
                                            name = "Ejemplo enterprise",
                                            summary = "Crear un plan enterprise",
                                            value = "{\"name\": \"Plan Enterprise\", \"price\": 299.99, \"duration\": 90}"
                                    )
                            }
                    )
            )
            @Valid @RequestBody OrderDTO dto
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderService.createOrder(dto));
    }

    @Operation(
            summary = "Actualizar pedido especial",
            description = "Actualiza todos los datos de un pedido especial existente"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Pedido actualizado exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = Order.class),
                            examples = @ExampleObject(
                                    name = "Pedido actualizado",
                                    value = "{\"id\": 1, \"name\": \"Plan Premium Plus\", \"price\": 149.99, \"duration\": 60}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Datos inválidos o incompletos"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Pedido no encontrado con el ID especificado"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Error interno del servidor"
            )
    })
    @PutMapping("/{id}")
    public ResponseEntity<Order> updateOrder(
            @Parameter(
                    name = "id",
                    description = "ID único del pedido a actualizar",
                    required = true,
                    example = "1"
            )
            @PathVariable Long id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Nuevos datos del pedido",
                    required = true,
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = OrderDTO.class),
                            examples = @ExampleObject(
                                    name = "Actualizar pedido",
                                    value = "{\"name\": \"Plan Premium Plus\", \"price\": 149.99, \"duration\": 60}"
                            )
                    )
            )
            @Valid @RequestBody OrderDTO dto
    ) {
        return ResponseEntity.ok(orderService.updateOrder(id, dto));
    }

    @Operation(
            summary = "Eliminar pedido especial",
            description = "Elimina un pedido especial del sistema de forma permanente"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "204",
                    description = "Pedido eliminado exitosamente"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Pedido no encontrado con el ID especificado"
            ),
            @ApiResponse(
                    responseCode = "500",
                    description = "Error interno del servidor"
            )
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteOrder(
            @Parameter(
                    name = "id",
                    description = "ID único del pedido a eliminar",
                    required = true,
                    example = "1"
            )
            @PathVariable Long id
    ) {
        orderService.deleteOrder(id);
        return ResponseEntity.noContent().build();
    }
}