package com.unitec.order_service.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.enums.SecuritySchemeType;
import io.swagger.v3.oas.annotations.info.Contact;
import io.swagger.v3.oas.annotations.info.Info;
import io.swagger.v3.oas.annotations.info.License;
import io.swagger.v3.oas.annotations.security.SecurityScheme;
import io.swagger.v3.oas.annotations.servers.Server;
import org.springframework.context.annotation.Configuration;

@Configuration
@OpenAPIDefinition(
        info = @Info(
                title = "Order Service API",
                version = "1.0.0",
                description = "Sistema de gestión de pedidos especiales y solicitudes de pedidos. " +
                        "Permite crear, actualizar y gestionar el ciclo de vida completo de pedidos " +
                        "con seguimiento de estados y fechas importantes.",
                contact = @Contact(
                        name = "Soporte Unitec",
                        email = "soporte@unitec.edu",
                        url = "https://unitec.edu"
                ),
                license = @License(
                        name = "MIT",
                        url = "https://opensource.org/licenses/MIT"
                )
        ),
        servers = {
                @Server(
                        url = "http://localhost:8080",
                        description = "Ambiente de Desarrollo"
                ),
                @Server(
                        url = "https://api.example.com",
                        description = "Ambiente de Producción"
                )
        }
)
@SecurityScheme(
        name = "Bearer Auth",
        type = SecuritySchemeType.HTTP,
        scheme = "bearer",
        description = "JWT token para autenticación"
)
public class OpenApiConfig {
}
