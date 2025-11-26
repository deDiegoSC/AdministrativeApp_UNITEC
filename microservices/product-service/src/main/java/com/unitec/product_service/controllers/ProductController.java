package com.unitec.product_service.controllers;

import com.unitec.product_service.entities.Product;
import com.unitec.product_service.services.ProductService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.concurrent.TimeUnit;

@RestController
@Tag(name = "Productos", description = "Controlador para gestión de productos")
public class ProductController {

    private final Logger logger= LoggerFactory.getLogger(ProductController.class);

    final private ProductService service;

    public ProductController(ProductService service) {
        this.service = service;
    }

    @Operation( summary = "Listar todos los productos")
    @GetMapping
    public ResponseEntity<?> list(@RequestHeader(name = "message-request", required = false) String message) {
        logger.info("Entrando a metodo del controller : list");
        logger.info("ESTE ES UN MENSAJE REQUEST ENVIADO POR EL HEADER DEL APIGATEWAY, message : {}",message);
        return ResponseEntity.ok(this.service.findAll());
    }

    @Operation( summary = "obtener datos del producto por su id")
    @GetMapping("/{id}")
    public ResponseEntity<?> findById(@PathVariable Long id) throws InterruptedException {
        logger.info("Entrando a metodo del productcontroller : findById");
        if (id.equals(10L)) {
            //throw new IllegalStateException("Producto no encontrado!");
        }

        if (id.equals(7L)) {
            TimeUnit.SECONDS.sleep(5L);
        }

        Optional<Product> productOptional = service.findById(id);
        if(productOptional.isPresent()){
            return ResponseEntity.ok(productOptional.orElseThrow());
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping
    public ResponseEntity<Product> create(@RequestBody Product product){
        logger.info("Entrando a metodo del productcontroller : create : {}",product);
        return ResponseEntity.status(HttpStatus.CREATED).body(service.save(product));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update (@PathVariable Long id, @RequestBody Product product){

        logger.info("Entrando a metodo del productcontroller : update : {}",product);
        Optional<Product> productOptional = service.findById(id);
        if(productOptional.isPresent()){
            Product productdb = productOptional.orElseThrow();
            productdb.setName(product.getName());
            productdb.setPrice(product.getPrice());
            productdb.setProductC(product.getProductC());
            return ResponseEntity.status(HttpStatus.CREATED).body(service.save(productdb));
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id){

        Optional<Product> productOptional = service.findById(id);
        if(productOptional.isPresent()){
            this.service.deleteById(id);
            logger.info("Entrando a metodo del productcontroller : delete, ELIMINADO : {}", productOptional.get());
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}