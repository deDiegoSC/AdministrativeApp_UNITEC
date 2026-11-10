package com.unitec.user_service.services;

import com.unitec.user_service.dto.*;
import com.unitec.user_service.entities.ERole;

import java.util.List;

public interface UserService {
    List<UserResponseDTO> findAll();
    UserResponseDTO findById(Long id);
    UserResponseDTO save(UserDTO userDTO);
    UserResponseDTO update(Long id, UserUpdateDTO userUpdateDTO);
    //EDITARPERFIL DEL USUARIO
    UserResponseDTO updateProfile(Long id, UserProfileUpdateDTO profileDTO);
    void delete(Long id);
    UserResponseDTO findByEmail(String email);
    UserResponseDTO findByDni(String dni);
    List<UserResponseDTO> findByRole(ERole role);
    List<UserResponseDTO> findEmployees();
    long getTotalUsersCount();
    long getActiveUsersCount();
    UserProfileResponseDTO getUserProfileById(Long id);
    UserProfileResponseDTO register(UserDTO userDTO);

    boolean verifyEmail(String token);

    void resendVerificationEmail(String email);
}

