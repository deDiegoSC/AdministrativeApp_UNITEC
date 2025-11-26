package com.unitec.product_service.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title="User CRUD",
                version= "1.0.0",
                description = "Este es el crud de administracio nde usuarios"
        )
)
public class OpenApiConfig {
}
