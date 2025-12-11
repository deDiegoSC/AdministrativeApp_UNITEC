package com.unitec.sales_service.services;

import com.unitec.sales_service.dto.SalesChartDTO;
import com.unitec.sales_service.dto.SalesDTO;
import com.unitec.sales_service.dto.SalesResponseDTO;
import com.unitec.sales_service.entities.Sales;
import com.unitec.sales_service.entities.external.Invoice;
import com.unitec.sales_service.entities.external.OrderRequest;
import com.unitec.sales_service.repositories.SalesRepository;
import com.unitec.sales_service.repositories.invoice.InvoiceRepository;
import com.unitec.sales_service.repositories.orders.OrderRequestRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class SalesService {

    @Autowired
    private SalesRepository salesRepository;

    @Autowired
    private OrderRequestRepository orderRequestRepository;

    @Autowired
    private InvoiceRepository invoiceRepository;

    // --- CRUD BÁSICO ---

    public List<SalesResponseDTO> getAllSales() {
        return salesRepository.findAll().stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    public SalesResponseDTO getSaleById(Long id) {
        Sales sale = findSaleById(id);
        return convertToResponseDTO(sale);
    }

    public List<SalesResponseDTO> getSalesByClientId(Long clientId) {
        return salesRepository.findByClientId(clientId).stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    public List<SalesResponseDTO> getSalesByOrigen(String origen) {
        return salesRepository.findByOrigen(origen).stream()
                .map(this::convertToResponseDTO)
                .collect(Collectors.toList());
    }

    @Transactional(transactionManager = "salesTransactionManager")
    public Sales createSale(SalesDTO dto) {
        Sales sale = new Sales();
        sale.setTotalVenta(dto.getTotalVenta());
        sale.setClientId(dto.getClientId());
        sale.setOrigen(dto.getOrigen());
        sale.setIdExterna(dto.getIdExterna());
        sale.setFecha(LocalDateTime.now());

        return salesRepository.save(sale);
    }

    @Transactional(transactionManager = "salesTransactionManager")
    public void deleteSale(Long id) {
        if (!salesRepository.existsById(id)) {
            throw new EntityNotFoundException("Venta no encontrada con id: " + id);
        }
        salesRepository.deleteById(id);
    }

    // --- SINCRONIZACIÓN OPTIMIZADA ---

    @Transactional(transactionManager = "salesTransactionManager")
    public int syncFromOrders() {
        LocalDateTime lastSync = getLastSyncDate("order");
        List<OrderRequest> completedOrders = orderRequestRepository.findCompletedOrdersSince(lastSync);

        int syncCount = 0;
        for (OrderRequest order : completedOrders) {
            // ✅ OPTIMIZADO: Una sola query en lugar de stream
            if (!salesRepository.existsByOrigenAndIdExterna("order", order.getId())) {
                Sales sale = new Sales();
                sale.setClientId(order.getClientId());
                sale.setTotalVenta(0.0); // ⚠️ TODO: Obtener total real de order_items
                sale.setFecha(order.getCompletedDate() != null ? order.getCompletedDate() : LocalDateTime.now());
                sale.setOrigen("order");
                sale.setIdExterna(order.getId());
                salesRepository.save(sale);
                syncCount++;
            }
        }

        return syncCount;
    }

    @Transactional(transactionManager = "salesTransactionManager")
    public int syncFromInvoices() {
        LocalDateTime lastSync = getLastSyncDate("invoice");
        List<Invoice> paidInvoices = invoiceRepository.findPaidInvoicesSince(lastSync);

        int syncCount = 0;
        for (Invoice invoice : paidInvoices) {
            // ✅ OPTIMIZADO: Una sola query
            if (!salesRepository.existsByOrigenAndIdExterna("invoice", invoice.getId())) {
                Sales sale = new Sales();
                sale.setClientId(invoice.getClientId());
                sale.setTotalVenta(invoice.getTotal());
                sale.setFecha(invoice.getCreatedAt());
                sale.setOrigen("invoice");
                sale.setIdExterna(invoice.getId());
                salesRepository.save(sale);
                syncCount++;
            }
        }

        return syncCount;
    }

    @Scheduled(cron = "0 0 * * * *")
    @Transactional(transactionManager = "salesTransactionManager")
    public void autoSyncSales() {
        syncFromOrders();
        syncFromInvoices();
    }

    // --- GRÁFICOS ---

    public Map<String, Object> getSalesByOrigenChart() {
        List<Object[]> results = salesRepository.getSalesByOrigen();

        List<SalesChartDTO> data = results.stream()
                .map(r -> new SalesChartDTO(
                        (String) r[0],
                        ((Number) r[1]).doubleValue(),
                        null
                ))
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("chartType", "pie");
        response.put("data", data);
        response.put("title", "Ventas por Origen");

        return response;
    }

    public Map<String, Object> getTopClientsChart() {
        List<Object[]> results = salesRepository.getTopClientsBySales();

        List<SalesChartDTO> data = results.stream()
                .limit(10)
                .map(r -> new SalesChartDTO(
                        "Cliente " + r[0],
                        ((Number) r[1]).doubleValue(),
                        ((Number) r[2]).longValue()
                ))
                .collect(Collectors.toList());

        Map<String, Object> response = new HashMap<>();
        response.put("chartType", "bar");
        response.put("data", data);
        response.put("title", "Top 10 Clientes");

        return response;
    }

    public Map<String, Double> getTotalSalesReport() {
        Map<String, Double> report = new HashMap<>();
        Double totalOrders = salesRepository.getTotalSalesByOrigen("order");
        Double totalInvoices = salesRepository.getTotalSalesByOrigen("invoice");

        report.put("totalOrders", totalOrders != null ? totalOrders : 0.0);
        report.put("totalInvoices", totalInvoices != null ? totalInvoices : 0.0);
        report.put("total", salesRepository.findAll().stream()
                .mapToDouble(Sales::getTotalVenta)
                .sum());

        return report;
    }

    public Map<String, Long> getCountByOrigen() {
        Map<String, Long> counts = new HashMap<>();
        counts.put("orders", salesRepository.countByOrigen("order"));
        counts.put("invoices", salesRepository.countByOrigen("invoice"));
        counts.put("total", salesRepository.count());

        return counts;
    }

    // --- PRIVADOS ---

    private Sales findSaleById(Long id) {
        return salesRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Venta no encontrada con id: " + id));
    }

    private SalesResponseDTO convertToResponseDTO(Sales sale) {
        return new SalesResponseDTO(
                sale.getId(),
                sale.getTotalVenta(),
                sale.getFecha(),
                sale.getClientId(),
                sale.getOrigen(),
                sale.getIdExterna()
        );
    }

    private LocalDateTime getLastSyncDate(String origen) {
        List<Sales> lastSales = salesRepository.findByOrigen(origen);
        if (lastSales.isEmpty()) {
            return LocalDateTime.now().minusYears(1);
        }
        return lastSales.stream()
                .map(Sales::getFecha)
                .max(LocalDateTime::compareTo)
                .orElse(LocalDateTime.now().minusYears(1));
    }
}
