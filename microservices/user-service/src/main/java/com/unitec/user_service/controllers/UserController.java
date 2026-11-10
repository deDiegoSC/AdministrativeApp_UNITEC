package com.unitec.user_service.controllers;


import com.unitec.user_service.dto.UserDTO;
import com.unitec.user_service.dto.UserProfileUpdateDTO;
import com.unitec.user_service.dto.UserResponseDTO;
import com.unitec.user_service.dto.UserUpdateDTO;
import com.unitec.user_service.entities.ERole;
import com.unitec.user_service.services.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import io.swagger.v3.oas.annotations.tags.Tags;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


import java.util.List;
import java.util.Map;

import com.unitec.user_service.dto.UserProfileResponseDTO;
@RestController
@Tag(name = "Usuarios", description = "Controlador para gestión de usuarios")
public class UserController {

    private final Logger logger = LoggerFactory.getLogger(UserController.class);

    @Autowired
    private UserService userService;

    @Operation(summary = "Registro público de nuevos usuarios (Siempre crea rol USER)")
    @PostMapping("/register")
    public ResponseEntity<UserProfileResponseDTO> register(@Valid @RequestBody UserDTO userDTO) {
        logger.info("Registrando nuevo usuario público: {}", userDTO.getEmail());
        UserProfileResponseDTO createdUser = userService.register(userDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdUser);
    }

    // ========== ENDPOINTS DE VERIFICACIÓN DE EMAIL ==========

    @Operation(summary = "Verificar email con token")
    @GetMapping("/verify-email")
    public ResponseEntity<Map<String, String>> verifyEmail(@RequestParam String token) {
        logger.info("Verificando email con token: {}", token);

        boolean verified = userService.verifyEmail(token);

        if (verified) {
            return ResponseEntity.ok(Map.of(
                    "message", "Email verificado exitosamente",
                    "status", "success"
            ));
        } else {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                    "message", "Token inválido o expirado",
                    "status", "error"
            ));
        }
    }

    @Operation(summary = "Reenviar email de verificación")
    @PostMapping("/resend-verification")
    public ResponseEntity<Map<String, String>> resendVerification(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        logger.info("Reenviando email de verificación a: {}", email);

        try {
            userService.resendVerificationEmail(email);
            return ResponseEntity.ok(Map.of(
                    "message", "Email de verificación reenviado exitosamente",
                    "status", "success"
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(Map.of(
                    "message", e.getMessage(),
                    "status", "error"
            ));
        }
    }

    // =========================================================

    @Operation(summary = "Sirve para crear users nuevos")
    @PostMapping
    public ResponseEntity<UserResponseDTO> create(@Valid @RequestBody UserDTO userDTO) {
        logger.info("Creando usuario: {}", userDTO.getEmail());
        UserResponseDTO createdUser = userService.save(userDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdUser);
    }

    @Operation(summary = "Sirve para actualizar la data entre del user, llama al id(Long), user(Object)")
    @PutMapping("/{id}")
    public ResponseEntity<UserResponseDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody UserUpdateDTO userUpdateDTO) {
        logger.info("Actualizando usuario con id: {}", id);
        UserResponseDTO updatedUser = userService.update(id, userUpdateDTO);
        return ResponseEntity.ok(updatedUser);
    }

    @Operation(summary = "Sirve para crear obtener todos los usuarios")
    @GetMapping
    public ResponseEntity<List<UserResponseDTO>> getAll() {
        logger.info("Obteniendo todos los usuarios");
        List<UserResponseDTO> users = userService.findAll();
        return ResponseEntity.ok(users);
    }

    @Operation(summary = "Sirve para crear obtener al usuario por su id en el path")
    @GetMapping("/{id}")
    public ResponseEntity<UserResponseDTO> getById(@PathVariable Long id) {
        logger.info("Obteniendo usuario con id: {}", id);
        UserResponseDTO user = userService.findById(id);
        return ResponseEntity.ok(user);
    }

    @Operation(summary = "Sirve para crear obtener al usuario por su email en el path")
    @GetMapping("/email/{email}")
    public ResponseEntity<UserResponseDTO> getByEmail(@PathVariable String email) {
        logger.info("Obteniendo usuario con email: {}", email);
        UserResponseDTO user = userService.findByEmail(email);
        return ResponseEntity.ok(user);
    }

    @Operation(summary = "Sirve para crear obtener al usuario por su dni en el path")
    @GetMapping("/dni/{dni}")
    public ResponseEntity<UserResponseDTO> getByDni(@PathVariable String dni) {
        logger.info("Obteniendo usuario con DNI: {}", dni);
        UserResponseDTO user = userService.findByDni(dni);
        return ResponseEntity.ok(user);
    }

    @Operation(summary = "Sirve para eliminar al usuario enviando el id del usuario en el path")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logger.info("Eliminando usuario con id: {}", id);
        userService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @Operation(summary = "Sirve para crear obtener al usuario por su propio rol")
    @GetMapping("/role/{role}")
    public ResponseEntity<List<UserResponseDTO>> getByRole(@PathVariable ERole role) {
        logger.info("Obteniendo usuarios con rol: {}", role);
        List<UserResponseDTO> users = userService.findByRole(role);
        return ResponseEntity.ok(users);
    }

    @Operation(summary = "Sirve para crear obtener al usuario menos al rol USER")
    @GetMapping("/employees")
    public ResponseEntity<List<UserResponseDTO>> getEmployees() {
        logger.info("Obteniendo empleados (ADMIN y BOSS)");
        List<UserResponseDTO> employees = userService.findEmployees();
        return ResponseEntity.ok(employees);
    }

    @Operation(summary = "Obtener el total de usuarios registrados")
    @GetMapping("/count/total")
    public ResponseEntity<Long> getTotalUsersCount() {
        logger.info("Obteniendo total de usuarios");
        return ResponseEntity.ok(userService.getTotalUsersCount());
    }

    @Operation(summary = "Obtener cantidad de usuarios activos")
    @GetMapping("/count/active")
    public ResponseEntity<Long> getActiveUsersCount() {
        logger.info("Obteniendo usuarios activos");
        return ResponseEntity.ok(userService.getActiveUsersCount());
    }

    @Operation(summary = "Obtener datos del perfil (Vista limpia para usuario)")
    @GetMapping("/profile/{id}")
    public ResponseEntity<UserProfileResponseDTO> getProfile(@PathVariable Long id) {
        logger.info("Solicitud de ver perfil propio: {}", id);
        UserProfileResponseDTO userProfile = userService.getUserProfileById(id);
        return ResponseEntity.ok(userProfile);
    }

    @Operation(summary = "El usuario actualiza su propio perfil (Nombre, Email, Teléfono, Contraseña)")
    @PatchMapping("/profile/{id}")
    public ResponseEntity<UserResponseDTO> updateProfile(
            @PathVariable Long id,
            @Valid @RequestBody UserProfileUpdateDTO profileDTO) {
        logger.info("Actualizando perfil del usuario: {}", id);
        UserResponseDTO updatedUser = userService.updateProfile(id, profileDTO);
        return ResponseEntity.ok(updatedUser);
    }
}