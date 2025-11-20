package com.unitec.user_service.dto;

import com.unitec.user_service.entities.ERole;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserDTO {
    
    @NotBlank(message = "El nombre es requerido")
    @Size(min = 2, max = 100, message = "El nombre debe tener entre 2 y 100 caracteres")
    private String name;

    @NotBlank(message = "El DNI es requerido")
    @Pattern(regexp = "^[0-9]{8,15}$", message = "El DNI debe tener entre 8 y 15 dígitos")
    private String dni;

    @NotBlank(message = "El email es requerido")
    @Email(message = "El formato del email es inválido")
    private String email;

    @NotBlank(message = "La contraseña es requerida")
    @Size(min = 6, max = 100, message = "La contraseña debe tener al menos 6 caracteres")
    private String password;

    @Pattern(regexp = "^\\+?[0-9]{8,15}$", message = "Formato de teléfono inválido")
    private String phone;

    private ERole role; // USER, ADMIN, BOSS
}
