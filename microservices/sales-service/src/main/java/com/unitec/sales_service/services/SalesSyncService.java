package com.unitec.sales_service.services;

import com.unitec.sales_service.entities.*;
import com.unitec.sales_service.repositories.invoices.InvoiceRepository;
import com.unitec.sales_service.repositories.orders.OrderRequestRepository;
import com.unitec.sales_service.repositories.sales.SaleRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class SalesSyncService {

    private final SaleRepository saleRepository;
    private final InvoiceRepository invoiceRepository;
    private final OrderRequestRepository orderRequestRepository;

    @Transactional
    public String syncData() {
        List<Sale> salesToSave = new ArrayList<>();

        // -------------------------------------------------
        // 1. PROCESAR INVOICES
        // -------------------------------------------------
        List<Invoice> invoices = invoiceRepository.findAll();

        for (Invoice inv : invoices) {
            // Buscamos si ya existe
            Sale sale = saleRepository.findByIdExternaAndOrigen(inv.getId(), "invoice");

            if (sale == null) {
                // Si no existe, creamos uno nuevo
                sale = new Sale();
                sale.setIdExterna(inv.getId());
                sale.setOrigen("invoice");
            }

            // Actualizamos los datos (sea nuevo o viejo)
            sale.setDate(inv.getCreatedAt());
            sale.setTotalVenta(inv.getTotal());

            salesToSave.add(sale);
        }

        // -------------------------------------------------
        // 2. PROCESAR ORDERS
        // -------------------------------------------------
        List<String> estadosValidos = Arrays.asList("PAID", "COMPLETED");
        List<OrderRequest> orders = orderRequestRepository.findByStatusIn(estadosValidos);

        for (OrderRequest ord : orders) {
            if (ord.getOrderDetails() != null) {
                // Buscamos si ya existe
                Sale sale = saleRepository.findByIdExternaAndOrigen(ord.getId(), "order");

                if (sale == null) {
                    // Si no existe, creamos uno nuevo
                    sale = new Sale();
                    sale.setIdExterna(ord.getId());
                    sale.setOrigen("order");
                }

                // Actualizamos datos
                // Preferimos paidDate, si es nulo usamos la fecha actual o created_at según tu lógica
                sale.setDate(ord.getPaidDate());
                sale.setTotalVenta(ord.getOrderDetails().getPrice());

                salesToSave.add(sale);
            }
        }

        // 3. GUARDAR TODO
        if (!salesToSave.isEmpty()) {
            saleRepository.saveAll(salesToSave);
        }

        return "Sincronización completada. Registros procesados/actualizados: " + salesToSave.size();
    }
}