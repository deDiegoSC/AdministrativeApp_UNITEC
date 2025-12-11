package com.unitec.sales_service.dto;
import java.util.Date;

// Ideal para gráficos de Línea o Barras (Ventas por día)
public interface SalesByDate {
    Date getSaleDate();
    Double getTotalAmount();
    Long getCount();
}