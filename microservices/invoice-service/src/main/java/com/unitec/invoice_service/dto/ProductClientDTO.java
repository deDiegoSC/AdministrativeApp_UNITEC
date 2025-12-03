package com.unitec.invoice_service.dto;

import lombok.Data;

@Data
public class ProductClientDTO {
    private Long id;
    private String name;
    private String description;
    private Double price;
    private Integer stock;
    private Long categoryId;
}
