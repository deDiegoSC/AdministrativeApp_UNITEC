package com.unitec.sales_service.dto;

// Ideal para gráficos de Pastel (Pie Chart) - Comparar Invoices vs Orders
public interface SalesByOrigin {
    String getOrigen();
    Double getTotalAmount();
}