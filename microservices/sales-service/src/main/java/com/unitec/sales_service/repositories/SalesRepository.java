package com.unitec.sales_service.repositories;

import com.unitec.sales_service.entities.Sales;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface SalesRepository extends JpaRepository<Sales, Long> {

    List<Sales> findByClientId(Long clientId);

    List<Sales> findByOrigen(String origen);

    // ✅ NUEVO: Más eficiente que stream().anyMatch()
    boolean existsByOrigenAndIdExterna(String origen, Long idExterna);

    @Query("SELECT SUM(s.totalVenta) FROM Sales s WHERE s.origen = :origen")
    Double getTotalSalesByOrigen(String origen);

    @Query("SELECT s.origen, SUM(s.totalVenta) FROM Sales s GROUP BY s.origen")
    List<Object[]> getSalesByOrigen();

    @Query("SELECT COUNT(s) FROM Sales s WHERE s.origen = :origen")
    Long countByOrigen(String origen);

    @Query("SELECT s.clientId, SUM(s.totalVenta), COUNT(s) FROM Sales s GROUP BY s.clientId ORDER BY SUM(s.totalVenta) DESC")
    List<Object[]> getTopClientsBySales();
}
