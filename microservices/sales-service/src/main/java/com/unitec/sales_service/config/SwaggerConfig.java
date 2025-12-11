package com.unitec.sales_service.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("Sales Service API")
                        .version("1.0")
                        .description("Microservicio para consolidación de ventas, reportes y dashboards.")
                        .contact(new Contact()
                                .name("Equipo de Desarrollo")
                                .email("dev@unitec.edu")));
    }
}