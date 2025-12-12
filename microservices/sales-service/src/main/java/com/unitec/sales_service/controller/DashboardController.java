package com.unitec.sales_service.controller;

import com.unitec.sales_service.dto.SalesByDate;
import com.unitec.sales_service.dto.SalesByOrigin;
import com.unitec.sales_service.repositories.sales.SaleRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.temporal.TemporalAdjusters;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
@Tag(name = "Dashboard Analytics", description = "Datos agregados para gráficos y KPIs")
public class DashboardController {

    private final SaleRepository saleRepository;

    @Operation(summary = "Totales por día (Semana actual Lun-Dom)",
            description = "Devuelve los totales de lunes a domingo de la semana actual. Los días sin ventas aparecen vacíos.")
    @GetMapping("/current-week-totals")
    public ResponseEntity<List<SalesByDate>> getCurrentWeekTotals() {
        // Obtener el lunes de la semana actual
        LocalDate today = LocalDate.now();
        LocalDate monday = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        LocalDate sunday = monday.plusDays(6);

        // Convertir a LocalDateTime
        LocalDateTime start = monday.atStartOfDay();
        LocalDateTime end = sunday.atTime(23, 59, 59);

        List<SalesByDate> weekData = saleRepository.findSalesGroupedByDateInRange(start, end);
        return ResponseEntity.ok(weekData);
    }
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
    @GetMapping("/TotalSales")
    public ResponseEntity<List<SalesByOrigin>> getSalesByOrigin() {
        return ResponseEntity.ok(saleRepository.findSalesGroupedByOrigin());
    }

    @Operation(summary = "KPIs Resumen", description = "Tarjetas de totales: Ingresos, Transacciones, Ticket Promedio")
    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getSummary() {

        Double totalRevenue = saleRepository.getTotalSalesHistory();
        long totalTransactions = saleRepository.count();
        Map<String, Object> response = new HashMap<>();
        response.put("totalRevenue", totalRevenue != null ? totalRevenue : 0.0);
        response.put("totalTransactions", totalTransactions);
        double averageTicket = totalTransactions > 0 ? (totalRevenue / totalTransactions) : 0.0;
        response.put("averageTicket", averageTicket);
        return ResponseEntity.ok(response);
    }

    @Operation(summary = "Total de Ventas por Periodo",
            description = "Obtiene el monto total de ventas según el periodo: day (hoy), week (última semana), month (último mes), total (histórico)")
    @GetMapping(value = "/total-sales", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Double> getTotalSalesByPeriod(
            @Parameter(description = "Periodo de tiempo (day, week, month, total)", example = "day")
            @RequestParam(defaultValue = "total") String period
    ) {
        LocalDateTime end = LocalDateTime.now();
        LocalDateTime start;
        Double totalSales;

        switch (period.toLowerCase()) {
            case "day":
                start = LocalDate.now().atStartOfDay();
                totalSales = saleRepository.getTotalSalesByDateRange(start, end);
                break;

            case "week":
                start = end.minusDays(7).with(LocalTime.MIN);
                totalSales = saleRepository.getTotalSalesByDateRange(start, end);
                break;

            case "month":
                start = end.minusMonths(1).with(LocalTime.MIN);
                totalSales = saleRepository.getTotalSalesByDateRange(start, end);
                break;

            case "total":
            default:
                totalSales = saleRepository.getTotalSalesHistory();
                break;
        }

        return ResponseEntity.ok(totalSales != null ? totalSales : 0.0);
    }

}