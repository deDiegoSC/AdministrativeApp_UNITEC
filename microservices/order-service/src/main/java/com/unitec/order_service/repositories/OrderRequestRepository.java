package com.unitec.order_service.repositories;

import com.unitec.order_service.entities.EOrderStatus;
import com.unitec.order_service.entities.OrderRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OrderRequestRepository extends JpaRepository<OrderRequest, Long> {

    List<OrderRequest> findByClientId(Long clientId);

    List<OrderRequest> findByIdOrder(Long idOrder);

    long countByStatus(EOrderStatus status);

    long countByStatusIn(List<EOrderStatus> statuses);
}
