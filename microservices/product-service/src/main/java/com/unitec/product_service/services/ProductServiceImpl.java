package com.unitec.product_service.services;

import com.unitec.product_service.dto.ProductDTO;
import com.unitec.product_service.dto.ProductResponseDTO;
import com.unitec.product_service.dto.ProductUpdateDTO;
import com.unitec.product_service.dto.CategoryResponseDTO;
import com.unitec.product_service.entities.Product;
import com.unitec.product_service.entities.Category;
import com.unitec.product_service.repositories.ProductRepository;
import com.unitec.product_service.repositories.CategoryRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProductServiceImpl implements ProductService {

    @Autowired
    private ProductRepository repository;

    @Autowired
    private CategoryRepository categoryRepository;

    @Autowired
    private Environment environment;

    @Override
    @Transactional
    public void updateStock(Long id, Integer quantityChange) {
        Product product = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException(
                        "Producto no encontrado con id: " + id));

        int newStock = product.getStock() + quantityChange;

        // Validación: El stock no puede ser negativo
        if (newStock < 0) {
            throw new IllegalStateException(
                    String.format("Stock insuficiente para el producto '%s'. " +
                                    "Disponible: %d, Solicitado: %d",
                            product.getName(),
                            product.getStock(),
                            Math.abs(quantityChange)));
        }

        product.setStock(newStock);
        repository.save(product);
    }


    @Override
    @Transactional(readOnly = true)
    public List<ProductResponseDTO> findAll() {
        return repository.findAll().stream()
                .map(this::convertToResponseDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public ProductResponseDTO findById(Long id) {
        Product product = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Producto no encontrado con id: " + id));
        return convertToResponseDTO(product);
    }

    @Override
    @Transactional
    public ProductResponseDTO save(ProductDTO productDTO) {
        Category category = null;

        // Solo asignar categoría si se envió el ID
        if (productDTO.getCategoryId() != null) {
            category = categoryRepository.findById(productDTO.getCategoryId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Categoría no encontrada con id: " + productDTO.getCategoryId()));
        }

        Product product = Product.builder()
                .name(productDTO.getName())
                .description(productDTO.getDescription())
                .price(productDTO.getPrice())
                .stock(productDTO.getStock())
                .category(category)
                .build();

        Product savedProduct = repository.save(product);
        return convertToResponseDTO(savedProduct);
    }

    @Override
    @Transactional
    public ProductResponseDTO update(Long id, ProductUpdateDTO productUpdateDTO) {
        Product product = repository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Producto no encontrado con id: " + id));

        if (productUpdateDTO.getName() != null) {
            product.setName(productUpdateDTO.getName());
        }

        if (productUpdateDTO.getDescription() != null) {
            product.setDescription(productUpdateDTO.getDescription());
        }

        if (productUpdateDTO.getPrice() != null) {
            product.setPrice(productUpdateDTO.getPrice());
        }

        if (productUpdateDTO.getStock() != null) {
            product.setStock(productUpdateDTO.getStock());
        }

        // Solo actualizar categoría si se envió el ID
        if (productUpdateDTO.getCategoryId() != null) {
            Category category = categoryRepository.findById(productUpdateDTO.getCategoryId())
                    .orElseThrow(() -> new EntityNotFoundException(
                            "Categoría no encontrada con id: " + productUpdateDTO.getCategoryId()));
            product.setCategory(category);
        }

        Product updatedProduct = repository.save(product);
        return convertToResponseDTO(updatedProduct);
    }

    @Override
    @Transactional
    public void deleteById(Long id) {
        if (!repository.existsById(id)) {
            throw new EntityNotFoundException("Producto no encontrado con id: " + id);
        }
        repository.deleteById(id);
    }

    private ProductResponseDTO convertToResponseDTO(Product product) {
        return ProductResponseDTO.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .stock(product.getStock())
                .productC(product.getProductC())
                .port(Integer.parseInt(environment.getProperty("local.server.port")))
                .categoryId(product.getCategory() != null ? product.getCategory().getId() : null)
                .build();
    }
}
