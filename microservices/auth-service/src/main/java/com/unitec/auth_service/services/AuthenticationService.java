package com.unitec.auth_service.services;

import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.proc.SecurityContext;
import com.unitec.auth_service.dto.LoginRequest;
import com.unitec.auth_service.dto.LoginResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.stream.Collectors;

@Service
public class AuthenticationService {

    private final Logger logger = LoggerFactory.getLogger(AuthenticationService.class);

    @Autowired
    private UserService userService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JWKSource<SecurityContext> jwkSource;

    public LoginResponse authenticate(LoginRequest request) {
        logger.info("Intentando autenticar usuario: {}", request.getEmail());

        // Cargar el usuario
        UserDetails userDetails = userService.loadUserByUsername(request.getEmail());

        // Verificar contraseña
        if (!passwordEncoder.matches(request.getPassword(), userDetails.getPassword())) {
            logger.error("Contraseña incorrecta para usuario: {}", request.getEmail());
            throw new BadCredentialsException("Credenciales inválidas");
        }

        // Verificar si el usuario está habilitado
        if (!userDetails.isEnabled()) {
            logger.error("Usuario deshabilitado: {}", request.getEmail());
            throw new BadCredentialsException("Usuario deshabilitado");
        }

        // Generar JWT
        String token = generateToken(userDetails);

        // Extraer roles
        var roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        logger.info("Autenticación exitosa para usuario: {} con roles: {}", request.getEmail(), roles);

        return LoginResponse.builder()
                .token(token)
                .type("Bearer")
                .email(userDetails.getUsername())
                .roles(roles)
                .expiresIn(7200L) // 2 horas
                .build();
    }

    private String generateToken(UserDetails userDetails) {
        Instant now = Instant.now();
        Instant expiry = now.plus(2, ChronoUnit.HOURS);

        var roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("http://127.0.0.1:9100")
                .issuedAt(now)
                .expiresAt(expiry)
                .subject(userDetails.getUsername())
                .claim("email", userDetails.getUsername())
                .claim("roles", roles)
                .claim("scope", "read write")
                .build();

        var encoderParameters = JwsHeader.with(() -> "RS256").build();
        
        JwtEncoder encoder = new NimbusJwtEncoder(jwkSource);
        
        return encoder.encode(JwtEncoderParameters.from(encoderParameters, claims)).getTokenValue();
    }
}
