package com.unitec.user_service.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.http.HttpMethod;
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable()) // Deshabilitar CSRF para pruebas
            .authorizeHttpRequests(auth -> auth
                // 1. Permitir acceso a Swagger y OpenAPI
                    .requestMatchers(HttpMethod.GET, "/**").permitAll()
                    .requestMatchers(HttpMethod.PUT, "/**").permitAll()
                    .requestMatchers(HttpMethod.PATCH, "/**").permitAll()

                    .requestMatchers(
                    "/v3/api-docs/**",
                    "/swagger-ui/**",
                    "/swagger-ui.html",
                    "/swagger-resources/**",
                    "/webjars/**",
                    "/register"

                ).permitAll()
                
                // 2. Permitir el endpoint público que acabas de ver (si quieres probar sin token)
                // .requestMatchers("/requests/**").permitAll() // <-- Descomenta si quieres probar todo público
                
                // 3. El resto requiere autenticación (si estás usando Tokens)
                .anyRequest().authenticated() 
            );

        // Si usas OAuth2/JWT descomenta esto:
        // http.oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()));

        // Si NO usas tokens aún y solo quieres probar, usa esto para permitir todo temporalmente:
        // http.authorizeHttpRequests(auth -> auth.anyRequest().permitAll()); 

        return http.build();
    }
}