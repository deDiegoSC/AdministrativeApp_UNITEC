package com.unitec.sales_service.repositories.orders;

import com.unitec.sales_service.entities.external.OrderRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface OrderRequestRepository extends JpaRepository<OrderRequest, Long> {

    @Query("SELECT o FROM OrderRequest o WHERE o.status = 'COMPLETED' AND o.completedDate > :since")
    List<OrderRequest> findCompletedOrdersSince(LocalDateTime since);
}
