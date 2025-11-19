package com.unitec.item_service.controllers;

import com.unitec.item_service.models.Item;
import com.unitec.item_service.services.ItemService;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.timelimiter.annotation.TimeLimiter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import com.example.common_service.entities.Product;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.client.circuitbreaker.CircuitBreakerFactory;
import org.springframework.cloud.context.config.annotation.RefreshScope;
import org.springframework.core.env.Environment;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.concurrent.CompletableFuture;

@RefreshScope
@RestController
public class ItemController {

    private final Logger logger= LoggerFactory.getLogger(ItemController.class);
    private final ItemService service;
    private final CircuitBreakerFactory circuitBreakerFactory;

    @Value("${configuration.text}")
    private String text;

    @Autowired
    private Environment env;
    public ItemController(ItemService service, CircuitBreakerFactory circuitBreakerFactory)
    {
        this.circuitBreakerFactory= circuitBreakerFactory;
        this.service = service;
    }

    @GetMapping("/fetch-config")
    public ResponseEntity<?> fetchConfigs(@Value("${server.port}") String port){
        Map<String, String> json = new HashMap<>();
        json.put("text", text);
        json.put("port",port);
        logger.info(port);
        logger.info(text);

        if(env.getActiveProfiles().length>0 && env.getActiveProfiles()[0].equals("dev")){
            json.put("autor.name",env.getProperty("configuration.autor.name"));
            json.put("autor.email",env.getProperty("configuration.autor.email"));

        }
        return ResponseEntity.ok(json);
    }

    @GetMapping
    public List<Item> list(@RequestParam(name = "name", required = false) String name,
                           @RequestHeader(name = "token-request", required = false) String token) {
        logger.info("Llamada a metodo del controller ItemController");
        logger.info("Request Parameter: {}",name);
        logger.info("Token: {}",token);
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> details(@PathVariable Long id) {
        Optional<Item> itemOptional = circuitBreakerFactory.create("items").run(() -> service.findById(id), e -> {
            System.out.println(e.getMessage());
            logger.error(e.getMessage());

            Product product = new Product();
            product.setProductC(
                    LocalDate.now());
            product.setId(1L);
            product.setName("Camara Sony");
            product.setPrice(
                    500.00);
            return Optional.of(new Item(product,
                    5));
        });

        if (itemOptional.isPresent()) {
            return ResponseEntity.ok(itemOptional.get());
        }

        return ResponseEntity.status(404)
                .body(Collections.singletonMap(
                        "message",
                        "No existe el producto en el microservicio msvc-products"));
    }

    @CircuitBreaker(name = "items", fallbackMethod = "getFallBackMethodProduct")
    @GetMapping("/details/{id}")
    public ResponseEntity<?> details2(@PathVariable Long id) {
        Optional<Item> itemOptional = service.findById(id);

        if (itemOptional.isPresent()) {
            return ResponseEntity.ok(itemOptional.get());
        }

        return ResponseEntity.status(404)
                .body(Collections.singletonMap(
                        "message",
                        "No existe el producto en el microservicio msvc-products"));
    }

    @CircuitBreaker(name = "items", fallbackMethod = "getFallBackMethodProduct2")
    @TimeLimiter(name = "items")
    @GetMapping("/details2/{id}")
    public CompletableFuture<?> details3(@PathVariable Long id) {
        return CompletableFuture.supplyAsync(() -> {
            Optional<Item> itemOptional = service.findById(id);

            if (itemOptional.isPresent()) {
                return ResponseEntity.ok(itemOptional.get());
            }

            return ResponseEntity.status(404)
                    .body(Collections.singletonMap(
                            "message",
                            "No existe el producto en el microservicio msvc-products"));

        });
    }

    public ResponseEntity<?> getFallBackMethodProduct(Throwable e) {
        System.out.println(e.getMessage());
        logger.error(e.getMessage());

        Product product = new Product();
        product.setProductC(
                LocalDate.now());
        product.setId(1L);
        product.setName("Camara Sony");
        product.setPrice(
                500.00);
        return ResponseEntity.ok(new Item(product,
                5));
    }

    public CompletableFuture<?> getFallBackMethodProduct2(Throwable e) {
        return CompletableFuture.supplyAsync(() -> {
            System.out.println(e.getMessage());
            logger.error(e.getMessage());

            Product product = new Product();
            product.setProductC(
                    LocalDate.now());
            product.setId(1L);
            product.setName("Camara Sony");
            product.setPrice(
                    500.00);
            return ResponseEntity.ok(new Item(product,
                    5));
        });
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Product create(@RequestBody Product product) {
        logger.info("Product creando: {}", product);
        return service.save(product);
    }

    @ResponseStatus(HttpStatus.CREATED)
    @PutMapping("/{id}")
    public Product update(@RequestBody Product product, @PathVariable Long id) {
        logger.info("Product actualizando: {}", product);
        return service.update(product, id);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        logger.info("Product eliminado con id: {}", id);
        service.delete(id);
    }


}