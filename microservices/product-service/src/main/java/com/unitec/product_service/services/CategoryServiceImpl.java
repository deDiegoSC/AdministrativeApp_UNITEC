package com.unitec.product_service.services;

import com.unitec.product_service.dto.CategoryDTO;
import com.unitec.product_service.dto.CategoryResponseDTO;
import com.unitec.product_service.dto.CategoryUpdateDTO;
import com.unitec.product_service.entities.Category;
import com.unitec.product_service.repositories.CategoryRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class CategoryServiceImpl implements CategoryService {

    @Autowired
    private CategoryRepository repository;

    @Override
    @Transactional(readOnly = true)
    public List<CategoryResponseDTO> findAll() {
        return repository.findAll().stream()
                .map(this::convertToResponseDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public CategoryResponseDTO findById(Long id) {
        Category category = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Categoría no encontrada con id: " + id));
        return convertToResponseDTO(category);
    }

    @Override
    @Transactional
    public CategoryResponseDTO save(CategoryDTO categoryDTO) {
        // validaque no exista una categoría con el mismo nombre
        if (repository.existsByName(categoryDTO.getName())) {
            throw new IllegalStateException(
                    "Ya existe una categoría con el nombre: " + categoryDTO.getName());
        }

        Category category = Category.builder()
                .name(categoryDTO.getName())
                .description(categoryDTO.getDescription())
                .active(categoryDTO.getActive() != null ? categoryDTO.getActive() : true)
                .build();

        Category savedCategory = repository.save(category);
        return convertToResponseDTO(savedCategory);
    }

    @Override
    @Transactional
    public CategoryResponseDTO update(Long id, CategoryUpdateDTO categoryUpdateDTO) {
        Category category = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Categoría no encontrada con id: " + id));

        if (categoryUpdateDTO.getName() != null) {
            // Validar que el nuevo nombre no esté en uso por otra categoría
            if (!category.getName().equals(categoryUpdateDTO.getName()) &&
                repository.existsByName(categoryUpdateDTO.getName())) {
                throw new IllegalStateException(
                        "Ya existe una categoría con el nombre: " + categoryUpdateDTO.getName());
            }
            category.setName(categoryUpdateDTO.getName());
        }

        if (categoryUpdateDTO.getDescription() != null) {
            category.setDescription(categoryUpdateDTO.getDescription());
        }

        if (categoryUpdateDTO.getActive() != null) {
            category.setActive(categoryUpdateDTO.getActive());
        }

        Category updatedCategory = repository.save(category);
        return convertToResponseDTO(updatedCategory);
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        if (!repository.existsById(id)) {
            throw new EntityNotFoundException("Categoría no encontrada con id: " + id);
        }
        repository.deleteById(id);
    }

    private CategoryResponseDTO convertToResponseDTO(Category category) {
        return CategoryResponseDTO.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .active(category.getActive())
                .createdAt(category.getCreatedAt())
                .build();
    }
}
