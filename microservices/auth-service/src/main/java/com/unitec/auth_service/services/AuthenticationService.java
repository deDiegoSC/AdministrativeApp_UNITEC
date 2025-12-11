package com.unitec.auth_service.services;

import com.nimbusds.jose.jwk.source.JWKSource;
import com.nimbusds.jose.proc.SecurityContext;
import com.unitec.auth_service.dto.LoginRequest;
import com.unitec.auth_service.dto.LoginResponse;
import com.unitec.auth_service.security.CustomUserDetails; // Asegúrate de importar esto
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

        // 1. Cargamos el usuario (que ahora devuelve CustomUserDetails)
        UserDetails userDetails = userService.loadUserByUsername(request.getEmail());

        // 2. Validaciones
        if (!passwordEncoder.matches(request.getPassword(), userDetails.getPassword())) {
            logger.error("Contraseña incorrecta para usuario: {}", request.getEmail());
            throw new BadCredentialsException("Credenciales inválidas");
        }
        if (!userDetails.isEnabled()) {
            logger.error("Usuario deshabilitado: {}", request.getEmail());
            throw new BadCredentialsException("Usuario deshabilitado");
        }

        // 3. Hacemos el casting para poder acceder al ID
        CustomUserDetails customUser = (CustomUserDetails) userDetails;

        // 4. Generamos el token pasando el usuario personalizado
        String token = generateToken(customUser);

        var roles = customUser.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        logger.info("Autenticación exitosa para usuario: {} (ID: {})", request.getEmail(), customUser.getId());

        // 5. Construimos la respuesta incluyendo el ID
        return LoginResponse.builder()
                .token(token)
                .type("Bearer")
                .id(customUser.getId()) // <--- Agregamos el ID a la respuesta JSON
                .email(customUser.getUsername())
                .roles(roles)
                .expiresIn(7200L) // 2 horas
                .build();
    }

    private String generateToken(CustomUserDetails userDetails) {
        Instant now = Instant.now();
        Instant expiry = now.plus(2, ChronoUnit.HOURS);

        var roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        // 6. Agregamos el "userId" dentro de los claims del Token
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("http://127.0.0.1:9100") // Ojo: Asegúrate que este issuer coincida con tu config
                .issuedAt(now)
                .expiresAt(expiry)
                .subject(userDetails.getUsername())
                .claim("userId", userDetails.getId()) // <--- AQUÍ VA EL ID DENTRO DEL TOKEN
                .claim("email", userDetails.getUsername())
                .claim("roles", roles)
                .claim("scope", "read write")
                .build();

        var encoderParameters = JwsHeader.with(() -> "RS256").build();

        JwtEncoder encoder = new NimbusJwtEncoder(jwkSource);

        return encoder.encode(JwtEncoderParameters.from(encoderParameters, claims)).getTokenValue();
    }
}