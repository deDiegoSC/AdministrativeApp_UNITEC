package com.unitec.auth_service.controllers;

import com.unitec.auth_service.dto.LoginRequest;
import com.unitec.auth_service.dto.LoginResponse;
import com.unitec.auth_service.services.AuthenticationService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
public class AuthController {

    private static final Logger logger = LoggerFactory.getLogger(AuthController.class);

    @Autowired
    private AuthenticationService authenticationService;

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        logger.info("=== ENTRÓ AL ENDPOINT DE LOGIN ===");
        logger.info("Email recibido: {}", request.getEmail());

        LoginResponse response = authenticationService.authenticate(request);

        logger.info("Login exitoso para: {}", request.getEmail());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/validate")
    public ResponseEntity<String> validateToken(@RequestHeader("Authorization") String token) {
        logger.info("=== VALIDANDO TOKEN ===");
        return ResponseEntity.ok("Token válido");
    }

    // Endpoint de prueba para verificar que el servicio está funcionando
    @GetMapping("/test")
    public ResponseEntity<String> test() {
        logger.info("=== TEST ENDPOINT LLAMADO ===");
        return ResponseEntity.ok("Auth service está funcionando!");
    }
}
