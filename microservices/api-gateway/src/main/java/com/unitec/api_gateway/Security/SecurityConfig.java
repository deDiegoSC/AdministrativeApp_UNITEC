package com.unitec.api_gateway.Security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.reactive.CorsConfigurationSource;
import org.springframework.web.cors.reactive.UrlBasedCorsConfigurationSource;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import reactor.core.publisher.Mono;

import java.util.Arrays;
import java.util.Collection;
import java.util.List;
import java.util.stream.Collectors;

import static org.springframework.security.config.Customizer.withDefaults;

@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    @org.springframework.beans.factory.annotation.Value("${CORS_ALLOWED_ORIGINS:http://localhost:5173,http://127.0.0.1:5173}")
    private String[] corsAllowedOrigins;

    @Bean
    public SecurityWebFilterChain securityWebFilterChain(ServerHttpSecurity http) {
        return http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(ServerHttpSecurity.CsrfSpec::disable)
                .authorizeExchange(authz -> {
                    authz.pathMatchers(org.springframework.http.HttpMethod.OPTIONS).permitAll();

                    // Swagger
                    authz.pathMatchers(
                            "/api/*/v3/api-docs/**",
                            "/api/*/swagger-ui/**",
                            "/api/*/swagger-ui.html"
                    ).permitAll();

                    // Auth
                    authz.pathMatchers("/api/auth/login", "/api/auth/test").permitAll();

                    // ========== RUTAS DE VERIFICACIÓN (PÚBLICAS) ==========
                    authz.pathMatchers(
                            org.springframework.http.HttpMethod.GET,
                            "/api/users/verify-email"
                    ).permitAll();

                    authz.pathMatchers(
                            org.springframework.http.HttpMethod.POST,
                            "/api/users/resend-verification"
                    ).permitAll();
                    // ======================================================

                    // Productos (lectura pública)
                    authz.pathMatchers(org.springframework.http.HttpMethod.GET, "/api/products/**").permitAll();

                    // Registro público
                    authz.pathMatchers(org.springframework.http.HttpMethod.POST, "/api/users/register").permitAll();

                    // Usuarios autenticados
                    authz.pathMatchers(org.springframework.http.HttpMethod.GET, "/api/users/**").hasAnyRole("USER", "ADMIN", "BOSS");
                    authz.pathMatchers(org.springframework.http.HttpMethod.PATCH, "/api/users/profile/**").hasAnyRole("USER", "ADMIN", "BOSS");

                    // Administración de productos
                    authz.pathMatchers("/api/products/**").hasAnyRole("ADMIN", "BOSS");

                    // Administración de usuarios
                    authz.pathMatchers("/api/users/**").hasAnyRole("ADMIN", "BOSS");

                    // Citas
                    authz.pathMatchers("/api/citas/**").hasAnyRole("USER", "ADMIN", "BOSS");

                    // Órdenes
                    authz.pathMatchers("/api/orders/**").hasAnyRole("USER", "ADMIN", "BOSS");

                    // Facturas
                    authz.pathMatchers("/api/invoices/**").hasAnyRole("USER", "ADMIN", "BOSS");

                    // Ventas
                    authz.pathMatchers("/api/sales/**").hasAnyRole("USER", "ADMIN", "BOSS");

                    authz.anyExchange().authenticated();
                })
                .oauth2Login(oauth -> oauth.loginPage("/oauth2/authorization/client-app"))
                .oauth2Client(withDefaults())
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(jwt ->
                        jwt.jwtAuthenticationConverter(source -> {
                            List<String> roles = source.getClaimAsStringList("roles");
                            if (roles == null || roles.isEmpty()) {
                                return Mono.just(new JwtAuthenticationToken(source, null));
                            }

                            Collection<GrantedAuthority> authorities = roles.stream()
                                    .map(role -> {
                                        String cleanRole = role.replace("ROLE_", "");
                                        return "ROLE_" + cleanRole;
                                    })
                                    .map(SimpleGrantedAuthority::new)
                                    .collect(Collectors.toList());

                            return Mono.just(new JwtAuthenticationToken(source, authorities));
                        })
                ))
                .build();
    }

    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList(corsAllowedOrigins));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setExposedHeaders(Arrays.asList("Authorization"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}