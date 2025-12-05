package com.unitec.cita_service.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title="CITASCRUD",
                version= "1.0.0",
                description = "Este es el crud de administracio nde citas"
        )
)
public class OpenApiConfig {
}
