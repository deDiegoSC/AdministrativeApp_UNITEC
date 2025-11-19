package com.unitec.item_service.services;

import com.example.common_service.entities.Product;
import com.unitec.item_service.models.Item;

import java.util.List;
import java.util.Optional;

public interface ItemService {
    List<Item> findAll();
    Optional<Item> findById(Long id);
    Product save(Product product);
    Product update(Product product, Long id);

    void delete(Long id);
}
