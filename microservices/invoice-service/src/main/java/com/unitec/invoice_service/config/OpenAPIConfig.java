package com.unitec.invoice_service.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenAPIConfig {

    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("API de Boletas/Invoices")
                        .version("1.0.0")
                        .description("Microservicio para la gestión de boletas (invoices). Permite crear y consultar boletas con ítems de productos e impresiones.")
                        .contact(new Contact()
                                .name("Equipo de Desarrollo")
                                .email("dev@unitec.com")
                                .url("https://unitec.com"))
                        .license(new License()
                                .name("Apache 2.0")
                                .url("https://www.apache.org/licenses/LICENSE-2.0.html")))
                .addServersItem(new Server()
                        .url("http://localhost:8080")
                        .description("Servidor de Desarrollo"))
                .addServersItem(new Server()
                        .url("http://api.unitec.com")
                        .description("Servidor de Producción"));
    }
}
