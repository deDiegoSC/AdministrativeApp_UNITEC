package com.unitec.product_service.services;

import com.unitec.product_service.dto.CategoryDTO;
import com.unitec.product_service.dto.CategoryResponseDTO;
import com.unitec.product_service.dto.CategoryUpdateDTO;
import java.util.List;

public interface CategoryService {
    List<CategoryResponseDTO> findAll();
    CategoryResponseDTO findById(Long id);
    CategoryResponseDTO save(CategoryDTO categoryDTO);
    CategoryResponseDTO update(Long id, CategoryUpdateDTO categoryUpdateDTO);
    void deleteById(Long id);
}
