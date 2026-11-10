package com.unitec.auth_service.models;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class User {
    private Long id;
    private String name;
    private String dni;
    private String email;
    private String password;  // ⭐ Ahora recibirá el password
    private Boolean enabled;
    private String role;
    private LocalDate dateC;
    private String phone;

    private Boolean emailVerified;
}
