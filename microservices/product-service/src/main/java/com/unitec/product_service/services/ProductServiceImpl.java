package com.unitec.product_service.services;

import com.unitec.product_service.dto.ProductDTO;
import com.unitec.product_service.dto.ProductResponseDTO;
import com.unitec.product_service.dto.ProductUpdateDTO;
import com.unitec.product_service.entities.Product;
import com.unitec.product_service.repositories.ProductRepository;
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
    private Environment environment;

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
        Product product = Product.builder()
                .name(productDTO.getName())
                .description(productDTO.getDescription())
                .price(productDTO.getPrice())
                .stock(productDTO.getStock())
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
                .build();
    }
}
