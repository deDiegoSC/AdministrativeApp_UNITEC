package com.unitec.product_service.services;

import com.unitec.product_service.dto.ProductDTO;
import com.unitec.product_service.dto.ProductResponseDTO;
import com.unitec.product_service.dto.ProductUpdateDTO;

import java.util.List;

public interface ProductService {
    List<ProductResponseDTO> findAll();
    ProductResponseDTO findById(Long id);
    ProductResponseDTO save(ProductDTO productDTO);
    ProductResponseDTO update(Long id, ProductUpdateDTO productUpdateDTO);
    void deleteById(Long id);
    void updateStock(Long id, Integer quantityChange);
}
