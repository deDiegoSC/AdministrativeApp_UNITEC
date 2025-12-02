package com.unitec.product_service.repositories;

import com.unitec.product_service.entities.Impression;
import com.unitec.product_service.entities.PrintFormat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface ImpressionRepository extends JpaRepository<Impression, Long> {
    Optional<Impression> findByFormatAndQuantity(PrintFormat format, Integer quantity);
    boolean existsByFormatAndQuantity(PrintFormat format, Integer quantity);
    List<Impression> findByActive(Boolean active);
    List<Impression> findByFormat(PrintFormat format);
}
