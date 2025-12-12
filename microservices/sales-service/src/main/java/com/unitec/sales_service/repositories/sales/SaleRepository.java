package com.unitec.sales_service.repositories.sales;

import com.unitec.sales_service.dto.SalesByDate;
import com.unitec.sales_service.dto.SalesByOrigin;
import com.unitec.sales_service.entities.Sale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {

    // ---------------------------------------------------------
    // 1. MÉTODOS PARA SINCRONIZACIÓN (ETL)
    // ---------------------------------------------------------
    Sale findByIdExternaAndOrigen(Long idExterna, String origen);


    // ---------------------------------------------------------
    // 2. MÉTODOS PARA REPORTES (TABLAS)
    // ---------------------------------------------------------
    // Listar todo ordenado por fecha
    List<Sale> findAllByOrderByDateDesc();

    // Listar filtrado por rango de fechas
    List<Sale> findByDateBetweenOrderByDateDesc(LocalDateTime start, LocalDateTime end);


    // ---------------------------------------------------------
    // 3. MÉTODOS PARA DASHBOARD (GRÁFICOS)
    // ---------------------------------------------------------

    @Query("SELECT COALESCE(SUM(s.totalVenta), 0.0) FROM Sale s " +
            "WHERE s.date BETWEEN :startDate AND :endDate")
    Double getTotalSalesByDateRange(@Param("startDate") LocalDateTime startDate,
                                    @Param("endDate") LocalDateTime endDate);
    // A. Gráfico de Línea (Todo el histórico)
    @Query("SELECT DATE(s.date) as saleDate, SUM(s.totalVenta) as totalAmount, COUNT(s) as count " +
            "FROM Sale s GROUP BY DATE(s.date) ORDER BY DATE(s.date) ASC")
    List<SalesByDate> findSalesGroupedByDate();

    // B. Gráfico de Línea (Filtrado por Rango: Semana, Mes, Año) -> ESTE ERA EL NUEVO
    @Query("SELECT DATE(s.date) as saleDate, SUM(s.totalVenta) as totalAmount, COUNT(s) as count " +
            "FROM Sale s " +
            "WHERE s.date BETWEEN :startDate AND :endDate " +
            "GROUP BY DATE(s.date) ORDER BY DATE(s.date) ASC")
    List<SalesByDate> findSalesGroupedByDateInRange(@Param("startDate") LocalDateTime startDate,
                                                    @Param("endDate") LocalDateTime endDate);

    // C. Gráfico de Pastel (Por Origen)
    @Query("SELECT s.origen as origen, SUM(s.totalVenta) as totalAmount " +
            "FROM Sale s GROUP BY s.origen")
    List<SalesByOrigin> findSalesGroupedByOrigin();

    // D. Tarjetas KPI (Total Vendido Histórico)
    @Query("SELECT SUM(s.totalVenta) FROM Sale s")
    Double getTotalSalesHistory();
}