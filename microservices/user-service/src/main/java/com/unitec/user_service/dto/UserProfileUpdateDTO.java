package com.unitec.user_service.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserProfileUpdateDTO {

    @Size(min = 2, max = 100, message = "El nombre debe tener entre 2 y 100 caracteres")
    private String name;

    @Email(message = "El formato del email es inválido")
    private String email;

    @Pattern(regexp = "^\\+?[0-9]{8,15}$", message = "Formato de teléfono inválido")
    private String phone;

    // --- NUEVOS CAMPOS PARA PASSWORD ---
    private String currentPassword;

    @Size(min = 6, max = 100, message = "La contraseña debe tener al menos 6 caracteres")
    private String newPassword;
}