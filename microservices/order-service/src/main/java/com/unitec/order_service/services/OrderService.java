package com.unitec.order_service.services;

import com.unitec.order_service.dto.CreateOrderRequest;
import com.unitec.order_service.dto.OrderItemRequest;
import com.unitec.order_service.entities.EOrderStatus;
import com.unitec.order_service.entities.Order;
import com.unitec.order_service.entities.OrderItem;
import com.unitec.order_service.entities.Plan;
import com.unitec.order_service.repositories.OrderRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private PlanService planService;

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
            .orElseThrow(() -> new EntityNotFoundException("Pedido no encontrado con id: " + id));
    }

    public List<Order> getOrdersByClientId(Long clientId) {
        return orderRepository.findByClientId(clientId);
    }

    @Transactional
    public Order createOrder(CreateOrderRequest request) {
        Order order = new Order();
        order.setClientId(request.getClientId());

        for (OrderItemRequest itemRequest : request.getItems()) {
            Plan plan = planService.getPlanById(itemRequest.getPlanId());

            OrderItem item = new OrderItem();
            item.setPlan(plan);
            item.setQuantity(itemRequest.getQuantity());
            item.setUnitPrice(plan.getPrice());
            item.setDaysPerUnit(plan.getDaysRequired());

            order.addItem(item);
        }

        order.calculateTotals();
        order.setStatus(EOrderStatus.CONFIRMED);

        return orderRepository.save(order);
    }

    @Transactional
    public Order updateOrderStatus(Long id, EOrderStatus newStatus) {
        Order order = getOrderById(id);

        validateStatusTransition(order.getStatus(), newStatus);

        order.setStatus(newStatus);

        if (newStatus == EOrderStatus.COMPLETED) {
            order.setCompletedDate(LocalDateTime.now());
        }

        return orderRepository.save(order);
    }

    @Transactional
    public Order cancelOrder(Long id) {
        Order order = getOrderById(id);

        if (order.getStatus() == EOrderStatus.COMPLETED) {
            throw new IllegalStateException("No se puede cancelar un pedido completado");
        }

        if (order.getStatus() == EOrderStatus.CANCELLED) {
            throw new IllegalStateException("El pedido ya está cancelado");
        }

        order.setStatus(EOrderStatus.CANCELLED);
        return orderRepository.save(order);
    }

    private void validateStatusTransition(EOrderStatus currentStatus, EOrderStatus newStatus) {
        boolean validTransition = switch (currentStatus) {
            case CONFIRMED -> newStatus == EOrderStatus.COMPLETED || newStatus == EOrderStatus.CANCELLED;
            case COMPLETED, CANCELLED -> false;
        };

        if (!validTransition) {
            throw new IllegalStateException(
                "Transición de estado inválida: " + currentStatus + " -> " + newStatus);
        }
    }
}
