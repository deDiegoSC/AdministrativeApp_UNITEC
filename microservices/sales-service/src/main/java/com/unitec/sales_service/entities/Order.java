package com.unitec.sales_service.entities;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "orders")
@Data
public class Order {
    @Id
    private Long id; // id_order
    
    private Double price; // El dato que necesitamos cruzar
}