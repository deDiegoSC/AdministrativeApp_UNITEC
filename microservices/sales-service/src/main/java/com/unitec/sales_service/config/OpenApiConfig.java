package com.unitec.sales_service.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "API de Ventas (Sales Service)",
                version = "1.0.0",
                description = "Microservicio encargado de consolidar ventas, órdenes y facturas.",
                contact = @Contact(name = "Soporte UNITEC", email = "soporte@unitec.edu")
        ),
        servers = {
                @Server(url = "http://localhost:8080", description = "Servidor Local")
        }
)
public class OpenApiConfig {
}