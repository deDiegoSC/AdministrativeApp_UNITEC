package com.unitec.sales_service.controller;

import com.unitec.sales_service.entities.Sale;
import com.unitec.sales_service.repositories.sales.SaleRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.io.PrintWriter;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/reports")
@RequiredArgsConstructor
@CrossOrigin(origins = "*") // Permite peticiones desde cualquier Frontend (React, Angular, etc.)
@Tag(name = "Reportes y Exportación", description = "Endpoints para listar datos detallados y descargar archivos (CSV/Excel)")
public class ReportController {

    private final SaleRepository saleRepository;

    // --------------------------------------------------------------------------------
    // ENDPOINT 1: LISTADO JSON (Para mostrar tablas en tu página web)
    // --------------------------------------------------------------------------------
    @Operation(summary = "Obtener lista detallada de ventas",
            description = "Devuelve un arreglo JSON con las ventas. Puede filtrarse por un rango de fechas específico. Si no se envían fechas, devuelve todo el historial.")
    @GetMapping("/sales")
    public List<Sale> getSalesList(
            @Parameter(description = "Fecha de inicio (Formato ISO: YYYY-MM-DDTHH:mm:ss)", example = "2025-11-01T00:00:00")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,

            @Parameter(description = "Fecha de fin (Formato ISO: YYYY-MM-DDTHH:mm:ss)", example = "2025-11-30T23:59:59")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate
    ) {
        // Lógica de filtrado
        if (startDate != null && endDate != null) {
            return saleRepository.findByDateBetweenOrderByDateDesc(startDate, endDate);
        }
        // Si no hay filtro, devuelve todo (ordenado por fecha descendente)
        return saleRepository.findAllByOrderByDateDesc();
    }

    // --------------------------------------------------------------------------------
    // ENDPOINT 2: DESCARGA CSV (Para botón "Exportar a Excel")
    // --------------------------------------------------------------------------------
    @Operation(summary = "Descargar reporte en CSV",
            description = "Genera un archivo .csv descargable con los datos filtrados. Ideal para abrir en Excel.")
    @GetMapping("/sales/download/csv")
    public void downloadCsv(
            HttpServletResponse response,
            @Parameter(description = "Fecha de inicio", example = "2025-11-01T00:00:00")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,

            @Parameter(description = "Fecha de fin", example = "2025-11-30T23:59:59")
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate
    ) throws IOException {

        // 1. Obtener los datos usando la misma lógica de filtro
        List<Sale> sales;
        if (startDate != null && endDate != null) {
            sales = saleRepository.findByDateBetweenOrderByDateDesc(startDate, endDate);
        } else {
            sales = saleRepository.findAllByOrderByDateDesc();
        }

        // 2. Configurar la respuesta HTTP para que el navegador sepa que es un archivo
        response.setContentType("text/csv");
        response.setHeader(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"reporte_ventas.csv\"");

        // 3. Escribir el contenido del CSV
        PrintWriter writer = response.getWriter();

        // Escribir Cabecera (Encabezados de columnas)
        writer.println("ID Venta,Fecha,Origen,ID Referencia,Monto Total");

        // Formato de fecha legible para Excel
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        // Escribir filas
        for (Sale sale : sales) {
            writer.printf("%d,%s,%s,%d,%.2f%n",
                    sale.getId(),
                    sale.getDate() != null ? sale.getDate().format(formatter) : "N/A", // Evitar error si fecha es null
                    sale.getOrigen(),
                    sale.getIdExterna(),
                    sale.getTotalVenta()
            );
        }

        // Cerrar el escritor (envía el archivo al usuario)
        writer.flush();
        writer.close();
    }

    @Operation(summary = "Obtener todas las ventas",
            description = "Devuelve todas las ventas registradas en el sistema ordenadas por fecha descendente")
    @GetMapping("/sales/all")
    public ResponseEntity<List<Sale>> getAllSales() {
        List<Sale> sales = saleRepository.findAllByOrderByDateDesc();
        return ResponseEntity.ok(sales);
    }

    @Operation(summary = "Obtener todas las ventas con paginación",
            description = "Devuelve todas las ventas con soporte de paginación")
    @GetMapping("/sales/paginated")
    public ResponseEntity<Page<Sale>> getAllSalesPaginated(
            @Parameter(description = "Número de página (inicia en 0)", example = "0")
            @RequestParam(defaultValue = "0") int page,

            @Parameter(description = "Tamaño de página", example = "15")
            @RequestParam(defaultValue = "15") int size
    ) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("date").descending());
        Page<Sale> salesPage = saleRepository.findAll(pageable);
        return ResponseEntity.ok(salesPage);
    }
}