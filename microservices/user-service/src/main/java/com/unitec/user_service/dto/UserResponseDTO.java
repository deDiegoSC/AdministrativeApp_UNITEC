package com.unitec.user_service.dto;

import com.unitec.user_service.entities.ERole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class UserResponseDTO {
    private Long id;
    private String name;
    private String dni;
    private String email;
    private String password;
    private String phone;
    private Boolean enabled;
    private Boolean emailVerified;
    private ERole role;
    private LocalDate dateC;
}
