package com.unitec.cita_service.repositories;

import com.unitec.cita_service.dto.CitaStatusCountDTO;
import com.unitec.cita_service.entities.Cita;
import com.unitec.cita_service.entities.ECitaStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CitaRepository extends JpaRepository<Cita, Long> {

    @Query("SELECT c FROM Cita c WHERE c.clientId = :clientId " +
           "ORDER BY CASE c.status " +
           "WHEN com.unitec.cita_service.entities.ECitaStatus.IN_REVIEW THEN 1 " +
           "WHEN com.unitec.cita_service.entities.ECitaStatus.APPROVED THEN 2 " +
           "WHEN com.unitec.cita_service.entities.ECitaStatus.PAID THEN 3 " +
           "WHEN com.unitec.cita_service.entities.ECitaStatus.COMPLETED THEN 4 " +
           "WHEN com.unitec.cita_service.entities.ECitaStatus.REJECTED THEN 5 " +
           "ELSE 6 END ASC, c.requestedDate DESC")
    List<Cita> findByClientId(@Param("clientId") Long clientId);

    @Query("SELECT c FROM Cita c WHERE " +
           "(:status IS NULL OR c.status = :status) AND " +
           "(:startDate IS NULL OR c.requestedDate >= :startDate) AND " +
           "(:endDate IS NULL OR c.requestedDate <= :endDate) " +
           "ORDER BY CASE c.status " +
           "WHEN com.unitec.cita_service.entities.ECitaStatus.IN_REVIEW THEN 1 " +
           "WHEN com.unitec.cita_service.entities.ECitaStatus.APPROVED THEN 2 " +
           "WHEN com.unitec.cita_service.entities.ECitaStatus.PAID THEN 3 " +
           "WHEN com.unitec.cita_service.entities.ECitaStatus.COMPLETED THEN 4 " +
           "WHEN com.unitec.cita_service.entities.ECitaStatus.REJECTED THEN 5 " +
           "ELSE 6 END ASC, c.requestedDate DESC")
    List<Cita> findAllFilteredAndOrdered(
            @Param("status") ECitaStatus status,
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate
    );

    @Query("SELECT c FROM Cita c WHERE " +
           "c.id != :excludeId AND " +
           "c.status NOT IN ('REJECTED', 'COMPLETED') AND " +
           "c.startDate < :endDate AND " +
           "c.endDate > :startDate")
    List<Cita> findOverlappingCitas(
            @Param("startDate") LocalDateTime startDate,
            @Param("endDate") LocalDateTime endDate,
            @Param("excludeId") Long excludeId
    );

    long countByStatus(ECitaStatus status);
    long countByStatusIn(List<ECitaStatus> statuses);
    List<Cita> findByClientEmail(String clientEmail);
}
