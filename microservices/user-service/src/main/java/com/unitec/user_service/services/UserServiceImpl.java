package com.unitec.user_service.services;

import com.unitec.user_service.dto.*;
import com.unitec.user_service.entities.ERole;
import com.unitec.user_service.entities.User;
import com.unitec.user_service.repositories.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private EmailService emailService;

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
    public UserProfileResponseDTO register(UserDTO userDTO) {
        // 1. Validaciones
        if (userRepository.findByEmail(userDTO.getEmail()).isPresent()) {
            throw new IllegalStateException("El email ya está registrado");
        }
        if (userRepository.findByDni(userDTO.getDni()).isPresent()) {
            throw new IllegalStateException("El DNI ya está registrado");
        }

        // 2. Generar token de verificación
        String verificationToken = UUID.randomUUID().toString();
        LocalDateTime tokenExpiry = LocalDateTime.now().plusHours(24); // Expira en 24 horas

        // 3. Construir usuario (SIN VERIFICAR AÚN)
        User user = User.builder()
                .name(userDTO.getName())
                .dni(userDTO.getDni())
                .email(userDTO.getEmail())
                .password(passwordEncoder.encode(userDTO.getPassword()))
                .phone(userDTO.getPhone())
                .role(ERole.USER)
                .enabled(true)
                .emailVerified(false) // ← NO VERIFICADO INICIALMENTE
                .verificationToken(verificationToken)
                .verificationTokenExpiry(tokenExpiry)
                .build();

        User savedUser = userRepository.save(user);

        // 4. Enviar email de verificación (asíncrono)
        try {
            emailService.sendVerificationEmail(
                    savedUser.getEmail(),
                    savedUser.getName(),
                    verificationToken
            );
        } catch (Exception e) {
            // Log el error pero no falla el registro
            System.err.println("Error enviando email: " + e.getMessage());
        }

        return convertToProfileResponseDTO(savedUser);
    }

    @Override
    @Transactional
    public boolean verifyEmail(String token) {
        Optional<User> userOpt = userRepository.findByVerificationToken(token);

        if (userOpt.isEmpty()) {
            return false; // Token inválido
        }

        User user = userOpt.get();

        // Verificar si el token expiró
        if (user.getVerificationTokenExpiry() != null && user.getVerificationTokenExpiry().isBefore(LocalDateTime.now())) {
            return false; // Token expirado
        }

        // Marcar como verificado
        user.setEmailVerified(true);
        user.setVerificationToken(null); // Limpiar token usado
        user.setVerificationTokenExpiry(null);

        userRepository.save(user);
        return true;
    }

    @Override
    @Transactional
    public void resendVerificationEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new EntityNotFoundException("No existe una cuenta registrada con ese correo"));

        if (Boolean.TRUE.equals(user.getEmailVerified())) {
            throw new IllegalStateException("Este correo electrónico ya está verificado. Ya puedes iniciar sesión.");
        }

        // Generar nuevo token
        String newToken = UUID.randomUUID().toString();
        user.setVerificationToken(newToken);
        user.setVerificationTokenExpiry(LocalDateTime.now().plusHours(24));

        userRepository.save(user);

        // Reenviar email
        try {
            emailService.sendVerificationEmail(user.getEmail(), user.getName(), newToken);
        } catch (Exception e) {
            throw new RuntimeException("Error al enviar email de verificación");
        }
    }

    @Override
    @Transactional
    public UserResponseDTO save(UserDTO userDTO) {
        if (userRepository.findByEmail(userDTO.getEmail()).isPresent()) {
            throw new IllegalStateException("El email ya está registrado");
        }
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
                .emailVerified(true) // Creado desde administración: verificado por defecto
                .build();

        User savedUser = userRepository.save(user);
        return convertToResponseDTO(savedUser);
    }

    @Override
    @Transactional
    public UserResponseDTO update(Long id, UserUpdateDTO userUpdateDTO) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado con id: " + id));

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

    @Override
    @Transactional
    public UserResponseDTO updateProfile(Long id, UserProfileUpdateDTO profileDTO) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado con id: " + id));

        if (profileDTO.getNewPassword() != null && !profileDTO.getNewPassword().isBlank()) {
            if (profileDTO.getCurrentPassword() == null || profileDTO.getCurrentPassword().isBlank()) {
                throw new IllegalArgumentException("Para cambiar la contraseña, debe ingresar su contraseña actual");
            }
            if (!passwordEncoder.matches(profileDTO.getCurrentPassword(), user.getPassword())) {
                throw new IllegalArgumentException("La contraseña actual es incorrecta");
            }
            user.setPassword(passwordEncoder.encode(profileDTO.getNewPassword()));
        }

        if (profileDTO.getName() != null) {
            user.setName(profileDTO.getName());
        }
        if (profileDTO.getPhone() != null) {
            user.setPhone(profileDTO.getPhone());
        }
        if (profileDTO.getEmail() != null && !profileDTO.getEmail().equals(user.getEmail())) {
            Optional<User> existingEmail = userRepository.findByEmail(profileDTO.getEmail());
            if (existingEmail.isPresent()) {
                throw new IllegalStateException("El email ya está registrado por otro usuario");
            }
            user.setEmail(profileDTO.getEmail());
        }

        User updatedUser = userRepository.save(user);
        return convertToResponseDTO(updatedUser);
    }

    @Override
    @Transactional(readOnly = true)
    public UserProfileResponseDTO getUserProfileById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado con id: " + id));
        return convertToProfileResponseDTO(user);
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
                .emailVerified(user.getEmailVerified())
                .role(user.getRole())
                .dateC(user.getDateC())
                .build();
    }

    private UserProfileResponseDTO convertToProfileResponseDTO(User user) {
        return UserProfileResponseDTO.builder()
                .id(user.getId())
                .name(user.getName())
                .dni(user.getDni())
                .email(user.getEmail())
                .phone(user.getPhone())
                .role(user.getRole())
                .dateC(user.getDateC())
                .build();
    }
}
