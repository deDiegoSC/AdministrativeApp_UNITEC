package com.unitec.user_service.services;

import com.unitec.user_service.dto.UserDTO;
import com.unitec.user_service.dto.UserResponseDTO;
import com.unitec.user_service.dto.UserUpdateDTO;
import com.unitec.user_service.entities.ERole;
import com.unitec.user_service.entities.User;
import com.unitec.user_service.repositories.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<UserResponseDTO> findAll() {
        return userRepository.findAll().stream()
                .map(this::convertToResponseDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponseDTO findById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado con id: " + id));
        return convertToResponseDTO(user);
    }

    @Override
    @Transactional
    public UserResponseDTO save(UserDTO userDTO) {
        // Verificar si el email ya existe
        if (userRepository.findByEmail(userDTO.getEmail()).isPresent()) {
            throw new IllegalStateException("El email ya está registrado");
        }

        // Verificar si el DNI ya existe
        if (userRepository.findByDni(userDTO.getDni()).isPresent()) {
            throw new IllegalStateException("El DNI ya está registrado");
        }

        User user = User.builder()
                .name(userDTO.getName())
                .dni(userDTO.getDni())
                .email(userDTO.getEmail())
                .password(passwordEncoder.encode(userDTO.getPassword()))
                .phone(userDTO.getPhone())
                .role(userDTO.getRole() != null ? userDTO.getRole() : ERole.USER)
                .enabled(true)
                .build();

        User savedUser = userRepository.save(user);
        return convertToResponseDTO(savedUser);
    }

    @Override
    @Transactional
    public UserResponseDTO update(Long id, UserUpdateDTO userUpdateDTO) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado con id: " + id));

        // Actualizar solo los campos que no sean null
        if (userUpdateDTO.getName() != null) {
            user.setName(userUpdateDTO.getName());
        }

        if (userUpdateDTO.getEmail() != null && !userUpdateDTO.getEmail().equals(user.getEmail())) {
            Optional<User> existingEmail = userRepository.findByEmail(userUpdateDTO.getEmail());
            if (existingEmail.isPresent()) {
                throw new IllegalStateException("El email ya está registrado por otro usuario");
            }
            user.setEmail(userUpdateDTO.getEmail());
        }

        if (userUpdateDTO.getPhone() != null) {
            user.setPhone(userUpdateDTO.getPhone());
        }

        if (userUpdateDTO.getEnabled() != null) {
            user.setEnabled(userUpdateDTO.getEnabled());
        }

        if (userUpdateDTO.getRole() != null) {
            user.setRole(userUpdateDTO.getRole());
        }

        User updatedUser = userRepository.save(user);
        return convertToResponseDTO(updatedUser);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        if (!userRepository.existsById(id)) {
            throw new EntityNotFoundException("Usuario no encontrado con id: " + id);
        }
        userRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponseDTO findByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado con email: " + email));
        return convertToResponseDTO(user);
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponseDTO findByDni(String dni) {
        User user = userRepository.findByDni(dni)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado con DNI: " + dni));
        return convertToResponseDTO(user);
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponseDTO> findByRole(ERole role) {
        return userRepository.findByRole(role).stream()
                .map(this::convertToResponseDTO)
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<UserResponseDTO> findEmployees() {
        return userRepository.findByRoleIn(Arrays.asList(ERole.ADMIN, ERole.BOSS)).stream()
                .map(this::convertToResponseDTO)
                .toList();
    }



    private UserResponseDTO convertToResponseDTO(User user) {
        return UserResponseDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .dni(user.getDni())
                .email(user.getEmail())
                .password(user.getPassword())
                .phone(user.getPhone())
                .enabled(user.getEnabled())
                .role(user.getRole())
                .dateC(user.getDateC())
                .build();
    }
    //CONTAR USUARIOS
    @Override
    @Transactional(readOnly = true)
    public long getTotalUsersCount() {
        return userRepository.count();
    }

    @Override
    @Transactional(readOnly = true)
    public long getActiveUsersCount() {
        return userRepository.countByEnabledStatus(true);
    }


}
