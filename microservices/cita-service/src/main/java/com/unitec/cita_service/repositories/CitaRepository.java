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

    List<Cita> findByClientId(Long clientId);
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