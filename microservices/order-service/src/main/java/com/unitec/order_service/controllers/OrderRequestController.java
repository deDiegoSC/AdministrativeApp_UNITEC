package com.unitec.order_service.controllers;

import com.unitec.order_service.dto.OrderRequestDTO;
import com.unitec.order_service.dto.OrderRequestResponseDTO;
import com.unitec.order_service.entities.EOrderStatus;
import com.unitec.order_service.entities.OrderRequest;
import com.unitec.order_service.services.OrderRequestService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("requests")
public class OrderRequestController {

    @Autowired
    private OrderRequestService orderRequestService;

    @GetMapping
    public ResponseEntity<List<OrderRequestResponseDTO>> getAllOrderRequests() {
        return ResponseEntity.ok(orderRequestService.getAllOrderRequests());
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderRequestResponseDTO> getOrderRequestById(@PathVariable Long id) {
        return ResponseEntity.ok(orderRequestService.getOrderRequestById(id));
    }

    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<OrderRequestResponseDTO>> getOrderRequestsByClient(@PathVariable Long clientId) {
        return ResponseEntity.ok(orderRequestService.getOrderRequestsByClientId(clientId));
    }

    @GetMapping("/order/{idOrder}")
    public ResponseEntity<List<OrderRequestResponseDTO>> getOrderRequestsByOrder(@PathVariable Long idOrder) {
        return ResponseEntity.ok(orderRequestService.getOrderRequestsByOrderId(idOrder));
    }

    @PostMapping
    public ResponseEntity<OrderRequest> createOrderRequest(@Valid @RequestBody OrderRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(orderRequestService.createOrderRequest(dto));
    }

    @PutMapping("/status/{id}")
    public ResponseEntity<OrderRequest> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, EOrderStatus> request) {
        return ResponseEntity.ok(orderRequestService.updateStatus(id, request.get("status")));
    }


    @PutMapping("/{id}/refuse")
    public ResponseEntity<OrderRequest> refuseOrderRequest(@PathVariable Long id) {
        return ResponseEntity.ok(orderRequestService.refuseOrderRequest(id));
    }
    @GetMapping("/count/{status}")
    public ResponseEntity<Long> getCountByStatus(@PathVariable EOrderStatus status) {
        return ResponseEntity.ok(orderRequestService.getCountByStatus(status));
    }

    @GetMapping("/count/pending")
    public ResponseEntity<Long> getActiveOrdersCount() {
        return ResponseEntity.ok(orderRequestService.getCountOfActiveOrders());
    }

}
