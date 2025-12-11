package com.unitec.order_service.services;

import com.unitec.order_service.dto.OrderRequestDTO;
import com.unitec.order_service.dto.OrderRequestResponseDTO;
import com.unitec.order_service.entities.EOrderStatus;
import com.unitec.order_service.entities.Order;
import com.unitec.order_service.entities.OrderRequest;
import com.unitec.order_service.repositories.OrderRequestRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.regex.Pattern;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;

@Service
public class OrderRequestService {

    @Autowired
    private OrderRequestRepository orderRequestRepository;

    @Autowired
    private OrderService orderService;

    public List<OrderRequestResponseDTO> getAllOrderRequests() {
        return orderRequestRepository.findAll().stream()
                .map(this::convertToResponseDTO)
                .toList();
    }
    @Transactional
    public OrderRequest updatePaymentCode(Long id, String newPaymentCode) {
        OrderRequest orderRequest = findOrderRequestById(id);

        // 1. Validar que el pedido no esté en un estado final
        if (orderRequest.getStatus() == EOrderStatus.COMPLETED || orderRequest.getStatus() == EOrderStatus.REFUSED) {
            throw new IllegalStateException("No se puede editar el código de pago de un pedido finalizado o rechazado.");
        }

        // 2. Validar formato (Misma validación que en el DTO: 2 a 5 dígitos)
        if (newPaymentCode == null || !Pattern.matches("^[0-9]{2,5}$", newPaymentCode)) {
            throw new IllegalArgumentException("El código de pago debe contener entre 2 y 5 dígitos numéricos.");
        }

        orderRequest.setPaymentCode(newPaymentCode);
        return orderRequestRepository.save(orderRequest);
    }

    public OrderRequestResponseDTO getOrderRequestById(Long id) {
        OrderRequest orderRequest = findOrderRequestById(id);
        return convertToResponseDTO(orderRequest);
    }

    public List<OrderRequestResponseDTO> getOrderRequestsByClientId(Long clientId) {
        return orderRequestRepository.findByClientId(clientId).stream()
                .map(this::convertToResponseDTO)
                .toList();
    }

    public List<OrderRequestResponseDTO> getOrderRequestsByOrderId(Long idOrder) {
        return orderRequestRepository.findByIdOrder(idOrder).stream()
                .map(this::convertToResponseDTO)
                .toList();
    }

    @Transactional
    public OrderRequest createOrderRequest(OrderRequestDTO dto) {
        // Validar que el Order existe
        Order order = orderService.getOrderById(dto.getIdOrder());

        OrderRequest orderRequest = new OrderRequest();
        orderRequest.setIdOrder(dto.getIdOrder());
        orderRequest.setClientId(dto.getClientId());
        orderRequest.setDirection(dto.getDirection());
        orderRequest.setOwnerName(dto.getOwnerName());
        orderRequest.setUbication(dto.getUbication());
        orderRequest.setPaymentCode(dto.getPaymentCode());
        orderRequest.setStatus(EOrderStatus.IN_REVIEW);

        return orderRequestRepository.save(orderRequest);
    }

    @Transactional
    public OrderRequest updateStatus(Long id, EOrderStatus newStatus) {
        OrderRequest orderRequest = findOrderRequestById(id);

        validateStatusTransition(orderRequest.getStatus(), newStatus);

        orderRequest.setStatus(newStatus);

        // Cuando se marca como PAID, guardar la fecha y calcular estimatedDeliveryDate
        if (newStatus == EOrderStatus.PAID) {
            LocalDateTime paidDate = LocalDateTime.now();
            orderRequest.setPaidDate(paidDate);

            // Obtener la duración del Order y calcular fecha estimada
            Order order = orderService.getOrderById(orderRequest.getIdOrder());
            orderRequest.setEstimatedDeliveryDate(paidDate.plusDays(order.getDuration()));
        }

        // Cuando se marca como COMPLETED, guardar la fecha
        if (newStatus == EOrderStatus.COMPLETED) {
            orderRequest.setCompletedDate(LocalDateTime.now());
        }

        return orderRequestRepository.save(orderRequest);
    }

    @Transactional
    public OrderRequest refuseOrderRequest(Long id) {
        OrderRequest orderRequest = findOrderRequestById(id);

        if (orderRequest.getStatus() == EOrderStatus.COMPLETED) {
            throw new IllegalStateException("No se puede rechazar un pedido completado");
        }

        if (orderRequest.getStatus() == EOrderStatus.REFUSED) {
            throw new IllegalStateException("El pedido ya está rechazado");
        }

        orderRequest.setStatus(EOrderStatus.REFUSED);
        return orderRequestRepository.save(orderRequest);
    }

    // --- MÉTODOS PRIVADOS ---

    private OrderRequest findOrderRequestById(Long id) {
        return orderRequestRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Pedido no encontrado con id: " + id));
    }

    private void validateStatusTransition(EOrderStatus currentStatus, EOrderStatus newStatus) {
        boolean validTransition = switch (currentStatus) {
            case IN_REVIEW -> newStatus == EOrderStatus.PAID || newStatus == EOrderStatus.REFUSED;
            case PAID -> newStatus == EOrderStatus.COMPLETED || newStatus == EOrderStatus.REFUSED;
            case COMPLETED, REFUSED -> false;
        };

        if (!validTransition) {
            throw new IllegalStateException(
                    "Transición de estado inválida: " + currentStatus + " -> " + newStatus);
        }
    }

    private OrderRequestResponseDTO convertToResponseDTO(OrderRequest orderRequest) {
        Order order = orderService.getOrderById(orderRequest.getIdOrder());

        return new OrderRequestResponseDTO(
                orderRequest.getId(),
                orderRequest.getIdOrder(),
                orderRequest.getClientId(),
                orderRequest.getDirection(),
                orderRequest.getOwnerName(),
                orderRequest.getUbication(),
                orderRequest.getPaymentCode(),
                orderRequest.getStatus(),
                orderRequest.getRequestDate(),
                orderRequest.getPaidDate(),
                orderRequest.getEstimatedDeliveryDate(),
                orderRequest.getCompletedDate(),
                order.getPrice()
        );
    }

    public long getCountByStatus(EOrderStatus status) {
        return orderRequestRepository.countByStatus(status);
    }

    public long getCountOfActiveOrders() {
        List<EOrderStatus> activeStatuses = Arrays.asList(
                EOrderStatus.IN_REVIEW,
                EOrderStatus.PAID
        );
        return orderRequestRepository.countByStatusIn(activeStatuses);
    }
    @Transactional
    public OrderRequest updateOrderRequest(Long id, OrderRequestDTO dto) {
        OrderRequest orderRequest = findOrderRequestById(id);

        // 1. Validar que el pedido no esté en un estado final
        // Generalmente solo deberíamos permitir editar si está EN REVISIÓN.
        // Si ya está PAGADO, depende de tu lógica de negocio (a veces ya salió el envío),
        // pero por seguridad bloquearemos ediciones en estados finales.
        if (orderRequest.getStatus() == EOrderStatus.COMPLETED || orderRequest.getStatus() == EOrderStatus.REFUSED) {
            throw new IllegalStateException("No se puede editar un pedido que ya ha sido finalizado o rechazado.");
        }

        // 2. Actualizar campos permitidos
        // Nota: Generalmente no se permite cambiar el clientId o idOrder en una edición simple
        // porque cambiaría el precio o el dueño, pero actualizamos los datos de contacto/entrega.

        orderRequest.setDirection(dto.getDirection());
        orderRequest.setOwnerName(dto.getOwnerName());
        orderRequest.setUbication(dto.getUbication());
        orderRequest.setPaymentCode(dto.getPaymentCode());

        // Si quisieras permitir cambiar el tipo de servicio (Order), descomenta la siguiente línea:
        // orderRequest.setIdOrder(dto.getIdOrder());

        return orderRequestRepository.save(orderRequest);
    }
}
