package com.unitec.sales_service.controller;

import com.unitec.sales_service.dto.SalesByDate;
import com.unitec.sales_service.dto.SalesByOrigin;
import com.unitec.sales_service.repositories.sales.SaleRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
@Tag(name = "Dashboard Analytics", description = "Datos agregados para gráficos y KPIs")
public class DashboardController {

    private final SaleRepository saleRepository;

    @Operation(summary = "Ventas por Fecha (Gráfico de Línea)",
            description = "Obtiene las ventas agrupadas por día. Soporta filtros rápidos: week, month, year.")
    @GetMapping("/sales-by-date")
    public ResponseEntity<List<SalesByDate>> getSalesByDate(
            @Parameter(description = "Rango de tiempo (week, month, year, all)", example = "week")
            @RequestParam(defaultValue = "all") String range
    ) {
        // ... (Tu lógica del switch case aquí) ...
        // (Nota: Pega aquí la lógica del switch que hicimos en el paso anterior)
        LocalDateTime end = LocalDateTime.now();
        LocalDateTime start;
        switch (range.toLowerCase()) {
            case "week":
                start = end.minusDays(7).with(LocalTime.MIN);
                return ResponseEntity.ok(saleRepository.findSalesGroupedByDateInRange(start, end));
            case "month":
                start = end.minusMonths(1).with(LocalTime.MIN);
                return ResponseEntity.ok(saleRepository.findSalesGroupedByDateInRange(start, end));
            case "year":
                start = end.minusYears(1).with(LocalTime.MIN);
                return ResponseEntity.ok(saleRepository.findSalesGroupedByDateInRange(start, end));
            default:
                return ResponseEntity.ok(saleRepository.findSalesGroupedByDate());
        }
    }

    @Operation(summary = "Ventas por Origen (Pie Chart)", description = "Compara ingresos de Facturas vs Pedidos")
    @GetMapping("/sales-by-origin")
    public ResponseEntity<List<SalesByOrigin>> getSalesByOrigin() {
        return ResponseEntity.ok(saleRepository.findSalesGroupedByOrigin());
    }

    @Operation(summary = "KPIs Resumen", description = "Tarjetas de totales: Ingresos, Transacciones, Ticket Promedio")
    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getSummary() {
        // ... (Tu lógica de resumen) ...
        Double totalRevenue = saleRepository.getTotalSalesHistory();
        long totalTransactions = saleRepository.count();
        Map<String, Object> response = new HashMap<>();
        response.put("totalRevenue", totalRevenue != null ? totalRevenue : 0.0);
        response.put("totalTransactions", totalTransactions);
        double averageTicket = totalTransactions > 0 ? (totalRevenue / totalTransactions) : 0.0;
        response.put("averageTicket", averageTicket);
        return ResponseEntity.ok(response);
    }
}