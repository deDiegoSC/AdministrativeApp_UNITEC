package com.unitec.order_service.services;

import com.unitec.order_service.dto.OrderDTO;
import com.unitec.order_service.entities.Order;
import com.unitec.order_service.repositories.OrderRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    public List<Order> getAllOrders() {
        return orderRepository.findAll();
    }

    public Order getOrderById(Long id) {
        return orderRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Order no encontrado con id: " + id));
    }

    @Transactional
    public Order createOrder(OrderDTO dto) {
        Order order = new Order();
        order.setName(dto.getName());
        order.setPrice(dto.getPrice());
        order.setDuration(dto.getDuration());

        return orderRepository.save(order);
    }

    @Transactional
    public Order updateOrder(Long id, OrderDTO dto) {
        Order order = getOrderById(id);

        order.setName(dto.getName());
        order.setPrice(dto.getPrice());
        order.setDuration(dto.getDuration());

        return orderRepository.save(order);
    }

    @Transactional
    public void deleteOrder(Long id) {
        if (!orderRepository.existsById(id)) {
            throw new EntityNotFoundException("Order no encontrado con id: " + id);
        }
        orderRepository.deleteById(id);
    }
}
