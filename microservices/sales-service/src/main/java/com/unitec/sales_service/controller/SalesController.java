package com.unitec.sales_service.controller;

import com.unitec.sales_service.dto.SalesDTO;
import com.unitec.sales_service.dto.SalesResponseDTO;
import com.unitec.sales_service.entities.Sales;
import com.unitec.sales_service.services.SalesService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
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
@Tag(name = "Controlador de Ventas", description = "Operaciones CRUD y Sincronización de ventas")
public class SalesController {

    @Autowired
    private SalesService salesService;

    // --- CRUD ENDPOINTS ---

    @Operation(summary = "Obtener todas las ventas", description = "Retorna un listado completo de las ventas registradas.")
    @GetMapping
    public ResponseEntity<List<SalesResponseDTO>> getAllSales() {
        return ResponseEntity.ok(salesService.getAllSales());
    }

    @Operation(summary = "Obtener venta por ID", description = "Busca una venta específica por su ID interno.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Venta encontrada"),
            @ApiResponse(responseCode = "404", description = "Venta no encontrada")
    })
    @GetMapping("/{id}")
    public ResponseEntity<SalesResponseDTO> getSaleById(@Parameter(description = "ID interno de la venta") @PathVariable Long id) {
        return ResponseEntity.ok(salesService.getSaleById(id));
    }

    @Operation(summary = "Obtener ventas por Client ID")
    @GetMapping("/client/{clientId}")
    public ResponseEntity<List<SalesResponseDTO>> getSalesByClientId(@PathVariable Long clientId) {
        return ResponseEntity.ok(salesService.getSalesByClientId(clientId));
    }

    @Operation(summary = "Obtener ventas por Origen")
    @GetMapping("/origen/{origen}")
    public ResponseEntity<List<SalesResponseDTO>> getSalesByOrigen(@PathVariable String origen) {
        return ResponseEntity.ok(salesService.getSalesByOrigen(origen));
    }

    @Operation(summary = "Crear venta manual", description = "Registra una nueva venta directamente en el sistema.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Venta creada exitosamente"),
            @ApiResponse(responseCode = "400", description = "Datos de entrada inválidos")
    })
    @PostMapping
    public ResponseEntity<Sales> createSale(@Valid @RequestBody SalesDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(salesService.createSale(dto));
    }

    @Operation(summary = "Eliminar venta")
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteSale(@PathVariable Long id) {
        salesService.deleteSale(id);
        return ResponseEntity.ok(Map.of("message", "Venta eliminada exitosamente"));
    }

    // --- SYNC ENDPOINTS ---

    @Operation(summary = "Sincronizar desde Orders", description = "Busca órdenes completadas en la DB de Orders e inserta las nuevas en Sales.")
    @PostMapping("/sync/orders")
    public ResponseEntity<Map<String, Object>> syncFromOrders() {
        int count = salesService.syncFromOrders();
        return ResponseEntity.ok(Map.of("message", "Sincronización completada", "recordsSynced", count));
    }

    @Operation(summary = "Sincronizar desde Invoices", description = "Busca facturas pagadas en la DB de Invoices e inserta las nuevas en Sales.")
    @PostMapping("/sync/invoices")
    public ResponseEntity<Map<String, Object>> syncFromInvoices() {
        int count = salesService.syncFromInvoices();
        return ResponseEntity.ok(Map.of("message", "Sincronización completada", "recordsSynced", count));
    }

    // --- CHART ENDPOINTS ---

    @Operation(summary = "Datos para gráfico: Por Origen", description = "Devuelve datos formateados para un Pie Chart (Orders vs Invoices).")
    @GetMapping("/charts/by-origen")
    public ResponseEntity<Map<String, Object>> getSalesByOrigenChart() {
        return ResponseEntity.ok(salesService.getSalesByOrigenChart());
    }

    @Operation(summary = "Datos para gráfico: Top 10 Clientes")
    @GetMapping("/charts/top-clients")
    public ResponseEntity<Map<String, Object>> getTopClientsChart() {
        return ResponseEntity.ok(salesService.getTopClientsChart());
    }

    // --- REPORTS ENDPOINTS ---

    @Operation(summary = "Reporte de totales por origen")
    @GetMapping("/reports/totals")
    public ResponseEntity<Map<String, Double>> getTotalSalesReport() {
        return ResponseEntity.ok(salesService.getTotalSalesReport());
    }

    @Operation(summary = "Reporte de conteo por origen")
    @GetMapping("/reports/count-by-origen")
    public ResponseEntity<Map<String, Long>> getCountByOrigen() {
        return ResponseEntity.ok(salesService.getCountByOrigen());
    }
}
