package com.unitec.order_service.entities;

public enum EOrderStatus {
    CONFIRMED,   // Pedido confirmado y pagado
    COMPLETED,   // Pedido completado y entregado
    CANCELLED    // Pedido cancelado
}