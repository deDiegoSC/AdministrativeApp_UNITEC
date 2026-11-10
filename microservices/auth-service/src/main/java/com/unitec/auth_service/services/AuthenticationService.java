package com.unitec.auth_service.services;

import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.proc.SecurityContext;
import com.unitec.auth_service.dto.LoginRequest;
import com.unitec.auth_service.dto.LoginResponse;
import com.unitec.auth_service.security.CustomUserDetails;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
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

    @Value("${AUTH_ISSUER_URI:http://127.0.0.1:9100}")
    private String issuerUri;

    public LoginResponse authenticate(LoginRequest request) {
        logger.info("Intentando autenticar usuario: {}", request.getEmail());

        try {
            // 1. Cargamos el usuario (lanzará DisabledException si no está verificado)
            UserDetails userDetails = userService.loadUserByUsername(request.getEmail());

            // 2. Validación de contraseña
            if (!passwordEncoder.matches(request.getPassword(), userDetails.getPassword())) {
                logger.error("Contraseña incorrecta para usuario: {}", request.getEmail());
                throw new BadCredentialsException("Credenciales inválidas");
            }

            // 3. Validación de usuario habilitado
            if (!userDetails.isEnabled()) {
                logger.error("Usuario deshabilitado: {}", request.getEmail());
                throw new BadCredentialsException("Usuario deshabilitado");
            }

            // 4. Si llegamos aquí, todo está OK - Generamos token
            CustomUserDetails customUser = (CustomUserDetails) userDetails;
            String token = generateToken(customUser);

            var roles = customUser.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.toList());

            logger.info("Autenticación exitosa para usuario: {} (ID: {})", request.getEmail(), customUser.getId());

            return LoginResponse.builder()
                    .token(token)
                    .type("Bearer")
                    .id(customUser.getId())
                    .name(customUser.getName())
                    .email(customUser.getUsername())
                    .enabled(customUser.isEnabled())
                    .roles(roles)
                    .expiresIn(7200L)
                    .build();

        } catch (DisabledException e) {
            logger.error("Email no verificado para: {}", request.getEmail());
            throw e;
        }
    }

    private String generateToken(CustomUserDetails userDetails) {
        Instant now = Instant.now();
        Instant expiry = now.plus(2, ChronoUnit.HOURS);

        var roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuerUri)
                .issuedAt(now)
                .expiresAt(expiry)
                .subject(userDetails.getUsername())
                .claim("userId", userDetails.getId())
                .claim("name", userDetails.getName() != null ? userDetails.getName() : "")
                .claim("email", userDetails.getUsername())
                .claim("roles", roles)
                .claim("scope", "read write")
                .build();

        var encoderParameters = JwsHeader.with(() -> "RS256").build();
        JwtEncoder encoder = new NimbusJwtEncoder(jwkSource);

        return encoder.encode(JwtEncoderParameters.from(encoderParameters, claims)).getTokenValue();
    }
}
