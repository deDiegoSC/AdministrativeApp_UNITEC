package com.unitec.order_service.controllers;

import com.unitec.order_service.dto.OrderRequestDTO;
import com.unitec.order_service.dto.OrderRequestResponseDTO;
import com.unitec.order_service.entities.EOrderStatus;
import com.unitec.order_service.entities.OrderRequest;
import com.unitec.order_service.services.OrderRequestService;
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
import java.util.Map;

@RestController
@RequestMapping("/requests")
@Tag(
        name = "Order Requests",
        description = "API para gestión de solicitudes de pedidos. Permite crear, obtener, actualizar estado y rechazar solicitudes con flujo de estados"
)
public class OrderRequestController {

    @Autowired
    private OrderRequestService orderRequestService;

    @Operation(
            summary = "Obtener todas las solicitudes de pedidos",
            description = "Recupera la lista completa de todas las solicitudes de pedidos en el sistema con su información detallada"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Lista de solicitudes obtenida exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = OrderRequestResponseDTO.class),
                            examples = @ExampleObject(
                                    name = "Lista de solicitudes",
                                    value = "[{\"id\": 1, \"idOrder\": 1, \"clientId\": 5, \"ownerName\": \"Juan García\", \"status\": \"IN_REVIEW\", \"price\": 99.99}]"
                            )
                    )
            ),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping
    public ResponseEntity<List<OrderRequestResponseDTO>> getAllOrderRequests() {
        return ResponseEntity.ok(orderRequestService.getAllOrderRequests());
    }

    @Operation(
            summary = "Obtener solicitud de pedido por ID",
            description = "Recupera una solicitud específica con todos sus detalles"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Solicitud encontrada",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = OrderRequestResponseDTO.class),
                            examples = @ExampleObject(
                                    name = "Solicitud",
                                    value = "{\"id\": 1, \"idOrder\": 1, \"clientId\": 5, \"direction\": \"Calle Principal 123\", \"ownerName\": \"Juan García\", \"ubication\": \"Centro Comercial\", \"paymentCode\": \"12345\", \"status\": \"IN_REVIEW\", \"requestDate\": \"2024-01-15T10:30:00\", \"paidDate\": null, \"estimatedDeliveryDate\": null, \"completedDate\": null, \"price\": 99.99}"
                            )
                    )
            ),
            @ApiResponse(responseCode = "404", description = "Solicitud no encontrada"),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/{id}")
    public ResponseEntity<OrderRequestResponseDTO> getOrderRequestById(
            @Parameter(
                    name = "id",
                    description = "ID único de la solicitud",
                    required = true,
                    example = "1"
            )
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(orderRequestService.getOrderRequestById(id));
    }

    @Operation(
            summary = "Obtener solicitudes por cliente",
            description = "Recupera todas las solicitudes asociadas a un cliente específico"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Solicitudes del cliente obtenidas",
                    content = @Content(mediaType = "application/json")
            ),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<OrderRequestResponseDTO>> getOrderRequestsByClient(
            @Parameter(
                    name = "clientId",
                    description = "ID del cliente",
                    required = true,
                    example = "5"
            )
            @PathVariable Long clientId
    ) {
        return ResponseEntity.ok(orderRequestService.getOrderRequestsByClientId(clientId));
    }

    @Operation(
            summary = "Obtener solicitudes por pedido",
            description = "Recupera todas las solicitudes para un pedido específico"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Solicitudes del pedido obtenidas",
                    content = @Content(mediaType = "application/json")
            ),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/order/{idOrder}")
    public ResponseEntity<List<OrderRequestResponseDTO>> getOrderRequestsByOrder(
            @Parameter(
                    name = "idOrder",
                    description = "ID del pedido",
                    required = true,
                    example = "1"
            )
            @PathVariable Long idOrder
    ) {
        return ResponseEntity.ok(orderRequestService.getOrderRequestsByOrderId(idOrder));
    }

    @Operation(
            summary = "Crear nueva solicitud de pedido",
            description = "Crea una nueva solicitud de pedido. La solicitud comienza en estado IN_REVIEW y se debe validar que el pedido exista"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "201",
                    description = "Solicitud creada exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = OrderRequest.class),
                            examples = @ExampleObject(
                                    name = "Solicitud creada",
                                    value = "{\"id\": 1, \"idOrder\": 1, \"clientId\": 5, \"direction\": \"Calle Principal 123\", \"ownerName\": \"Juan García\", \"ubication\": \"Centro Comercial\", \"paymentCode\": \"12345\", \"status\": \"IN_REVIEW\"}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Datos inválidos. Verifique los campos requeridos y sus restricciones"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "El pedido (Order) especificado no existe"
            ),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PostMapping
    public ResponseEntity<OrderRequest> createOrderRequest(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Datos requeridos para crear una solicitud de pedido",
                    required = true,
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = OrderRequestDTO.class),
                            examples = @ExampleObject(
                                    name = "Crear solicitud",
                                    value = "{\"idOrder\": 1, \"clientId\": 5, \"direction\": \"Calle Principal 123, Apartamento 4B\", \"ownerName\": \"Juan García\", \"ubication\": \"Centro Comercial, Piso 2\", \"paymentCode\": \"12345\"}"
                            )
                    )
            )
            @Valid @RequestBody OrderRequestDTO dto
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderRequestService.createOrderRequest(dto));
    }

    @Operation(
            summary = "Actualizar estado de solicitud",
            description = "Cambia el estado de una solicitud de pedido. Transiciones válidas: IN_REVIEW -> (PAID, REFUSED), PAID -> (COMPLETED, REFUSED), COMPLETED -> (no permitidas), REFUSED -> (no permitidas)"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Estado actualizado exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            examples = @ExampleObject(
                                    name = "Estado actualizado",
                                    value = "{\"id\": 1, \"status\": \"PAID\", \"paidDate\": \"2024-01-15T11:00:00\", \"estimatedDeliveryDate\": \"2024-02-14T11:00:00\"}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Transición de estado no válida o solicitud en estado final (COMPLETED, REFUSED)"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Solicitud no encontrada"
            ),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PutMapping("/status/{id}")
    public ResponseEntity<OrderRequest> updateStatus(
            @Parameter(
                    name = "id",
                    description = "ID de la solicitud",
                    required = true,
                    example = "1"
            )
            @PathVariable Long id,
            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Nuevo estado para la solicitud",
                    required = true,
                    content = @Content(
                            mediaType = "application/json",
                            examples = {
                                    @ExampleObject(
                                            name = "Cambiar a PAID",
                                            value = "{\"status\": \"PAID\"}"
                                    ),
                                    @ExampleObject(
                                            name = "Cambiar a COMPLETED",
                                            value = "{\"status\": \"COMPLETED\"}"
                                    ),
                                    @ExampleObject(
                                            name = "Cambiar a REFUSED",
                                            value = "{\"status\": \"REFUSED\"}"
                                    )
                            }
                    )
            )
            @RequestBody Map<String, EOrderStatus> request
    ) {
        return ResponseEntity.ok(orderRequestService.updateStatus(id, request.get("status")));
    }

    @Operation(
            summary = "Rechazar solicitud de pedido",
            description = "Rechaza una solicitud. No se puede rechazar si ya está completada o rechazada"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Solicitud rechazada exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            examples = @ExampleObject(
                                    name = "Solicitud rechazada",
                                    value = "{\"id\": 1, \"status\": \"REFUSED\"}"
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "No se puede rechazar: solicitud completada o ya rechazada"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Solicitud no encontrada"
            ),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PutMapping("/{id}/refuse")
    public ResponseEntity<OrderRequest> refuseOrderRequest(
            @Parameter(
                    name = "id",
                    description = "ID de la solicitud a rechazar",
                    required = true,
                    example = "1"
            )
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(orderRequestService.refuseOrderRequest(id));
    }

    @Operation(
            summary = "Contar solicitudes por estado",
            description = "Retorna la cantidad de solicitudes en un estado específico"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Cantidad obtenida",
                    content = @Content(
                            mediaType = "application/json",
                            examples = @ExampleObject(
                                    name = "Contador",
                                    value = "5"
                            )
                    )
            ),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/count/{status}")
    public ResponseEntity<Long> getCountByStatus(
            @Parameter(
                    name = "status",
                    description = "Estado a contar (IN_REVIEW, PAID, COMPLETED, REFUSED)",
                    required = true,
                    example = "IN_REVIEW"
            )
            @PathVariable EOrderStatus status
    ) {
        return ResponseEntity.ok(orderRequestService.getCountByStatus(status));
    }

    @Operation(
            summary = "Contar pedidos activos",
            description = "Retorna la cantidad de pedidos en estados activos (IN_REVIEW y PAID)"
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Cantidad de pedidos activos",
                    content = @Content(
                            mediaType = "application/json",
                            examples = @ExampleObject(
                                    name = "Pedidos activos",
                                    value = "12"
                            )
                    )
            ),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @GetMapping("/count/pending")
    public ResponseEntity<Long> getActiveOrdersCount() {
        return ResponseEntity.ok(orderRequestService.getCountOfActiveOrders());
    }

    @Operation(
            summary = "Actualizar código de pago",
            description = "Permite editar el código de pago de una solicitud existente, siempre que no esté completada o rechazada."
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Código de pago actualizado exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            examples = @ExampleObject(
                                    name = "Código actualizado",
                                    value = "{\"id\": 1, \"paymentCode\": \"99999\", \"status\": \"IN_REVIEW\"}"
                            )
                    )
            ),
            @ApiResponse(responseCode = "400", description = "Formato de código inválido o estado del pedido no permite edición"),
            @ApiResponse(responseCode = "404", description = "Solicitud no encontrada")
    })
    @PatchMapping("/{id}/updateCode")
    public ResponseEntity<OrderRequest> updatePaymentCode(
            @Parameter(description = "ID de la solicitud", required = true, example = "1")
            @PathVariable Long id,

            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Nuevo código de pago (JSON)",
                    required = true,
                    content = @Content(
                            mediaType = "application/json",
                            examples = @ExampleObject(value = "{\"paymentCode\": \"54321\"}")
                    )
            )
            @RequestBody Map<String, String> body
    ) {
        String newCode = body.get("paymentCode");
        return ResponseEntity.ok(orderRequestService.updatePaymentCode(id, newCode));
    }
    @Operation(
            summary = "Editar solicitud de pedido",
            description = "Actualiza los datos de contacto, ubicación y código de pago de una solicitud existente. No se permite editar si la solicitud está completada o rechazada."
    )
    @ApiResponses(value = {
            @ApiResponse(
                    responseCode = "200",
                    description = "Solicitud actualizada exitosamente",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = OrderRequest.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Datos inválidos o estado del pedido no permite edición"
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "Solicitud no encontrada"
            ),
            @ApiResponse(responseCode = "500", description = "Error interno del servidor")
    })
    @PutMapping("/{id}")
    public ResponseEntity<OrderRequest> updateOrderRequest(
            @Parameter(
                    name = "id",
                    description = "ID de la solicitud a editar",
                    required = true,
                    example = "1"
            )
            @PathVariable Long id,

            @io.swagger.v3.oas.annotations.parameters.RequestBody(
                    description = "Nuevos datos para la solicitud",
                    required = true,
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = OrderRequestDTO.class)
                    )
            )
            @Valid @RequestBody OrderRequestDTO dto
    ) {
        return ResponseEntity.ok(orderRequestService.updateOrderRequest(id, dto));
    }
}
