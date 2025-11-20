package com.unitec.user_service.controllers;


import com.unitec.user_service.dto.UserDTO;
import com.unitec.user_service.dto.UserResponseDTO;
import com.unitec.user_service.dto.UserUpdateDTO;
import com.unitec.user_service.entities.ERole;
import com.unitec.user_service.services.UserService;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
public class UserController {

    private final Logger logger = LoggerFactory.getLogger(UserController.class);

    @Autowired
    private UserService userService;


    @PostMapping
    public ResponseEntity<UserResponseDTO> create(@Valid @RequestBody UserDTO userDTO) {
        logger.info("Creando usuario: {}", userDTO.getEmail());
        UserResponseDTO createdUser = userService.save(userDTO);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdUser);
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserResponseDTO> update(
            @PathVariable Long id,
            @Valid @RequestBody UserUpdateDTO userUpdateDTO) {
        logger.info("Actualizando usuario con id: {}", id);
        UserResponseDTO updatedUser = userService.update(id, userUpdateDTO);
        return ResponseEntity.ok(updatedUser);
    }

    @GetMapping
    public ResponseEntity<List<UserResponseDTO>> getAll() {
        logger.info("Obteniendo todos los usuarios");
        List<UserResponseDTO> users = userService.findAll();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserResponseDTO> getById(@PathVariable Long id) {
        logger.info("Obteniendo usuario con id: {}", id);
        UserResponseDTO user = userService.findById(id);
        return ResponseEntity.ok(user);
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<UserResponseDTO> getByEmail(@PathVariable String email) {
        logger.info("Obteniendo usuario con email: {}", email);
        UserResponseDTO user = userService.findByEmail(email);
        return ResponseEntity.ok(user);
    }

    @GetMapping("/dni/{dni}")
    public ResponseEntity<UserResponseDTO> getByDni(@PathVariable String dni) {
        logger.info("Obteniendo usuario con DNI: {}", dni);
        UserResponseDTO user = userService.findByDni(dni);
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        logger.info("Eliminando usuario con id: {}", id);
        userService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/role/{role}")
    public ResponseEntity<List<UserResponseDTO>> getByRole(@PathVariable ERole role) {
        logger.info("Obteniendo usuarios con rol: {}", role);
        List<UserResponseDTO> users = userService.findByRole(role);
        return ResponseEntity.ok(users);
    }

    @GetMapping("/employees")
    public ResponseEntity<List<UserResponseDTO>> getEmployees() {
        logger.info("Obteniendo empleados (ADMIN y BOSS)");
        List<UserResponseDTO> employees = userService.findEmployees();
        return ResponseEntity.ok(employees);
    }
}
