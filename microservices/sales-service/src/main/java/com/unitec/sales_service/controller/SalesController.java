package com.unitec.sales_service.controller;

import com.unitec.sales_service.services.SalesSyncService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequiredArgsConstructor
@Tag(name = "Sincronización (ETL)", description = "Endpoints para extraer, transformar y cargar datos de ventas")
public class SalesController {

    private final SalesSyncService salesSyncService;

    @Operation(summary = "Ejecutar sincronización manual",
            description = "Extrae facturas y órdenes pagadas de las otras DBs y actualiza la tabla local de ventas.")
    @ApiResponse(responseCode = "200", description = "Sincronización exitosa")
    @PostMapping("/sync")
    public ResponseEntity<String> syncSalesData() {
        String result = salesSyncService.syncData();
        return ResponseEntity.ok(result);
    }
}