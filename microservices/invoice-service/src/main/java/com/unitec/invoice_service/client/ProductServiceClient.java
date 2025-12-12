package com.unitec.invoice_service.client;


import com.unitec.invoice_service.dto.ImpressionClientDTO;
import com.unitec.invoice_service.dto.ProductClientDTO;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.*;

@FeignClient(name = "product-service")
public interface ProductServiceClient {

    @GetMapping("/{id}")
    ProductClientDTO findProductById(@PathVariable("id") Long id);

    @GetMapping("/impressions/{id}")
    ImpressionClientDTO findImpressionById(@PathVariable("id") Long id);

    @PutMapping("/{id}/stock")
    void updateStock(@PathVariable("id") Long id, @RequestParam Integer quantity);
}
