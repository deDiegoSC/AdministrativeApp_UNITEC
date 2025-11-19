package com.unitec.product_service.repositories;

import com.unitec.product_service.entities.Product;
import org.springframework.data.repository.CrudRepository;

public interface ProductRepository extends CrudRepository<Product,Long> {


}
