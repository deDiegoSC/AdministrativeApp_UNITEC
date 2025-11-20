package com.unitec.user_service.services;

import com.unitec.user_service.dto.UserDTO;
import com.unitec.user_service.dto.UserResponseDTO;
import com.unitec.user_service.dto.UserUpdateDTO;
import com.unitec.user_service.entities.ERole;
import com.unitec.user_service.entities.User;
import com.unitec.user_service.repositories.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willDoNothing;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("UserService Unit Tests")
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserServiceImpl userService;

    private User testUser;
    private UserDTO testUserDTO;

    @BeforeEach
    void setUp() {
        testUser = User.builder()
                .id(1L)
                .name("Juan Perez")
                .dni("12345678")
                .email("juan@test.com")
                .password("encodedPassword")
                .phone("555-1234")
                .enabled(true)
                .role(ERole.USER)
                .dateC(LocalDate.now())
                .build();

        testUserDTO = new UserDTO();
        testUserDTO.setName("Juan Perez");
        testUserDTO.setDni("12345678");
        testUserDTO.setEmail("juan@test.com");
        testUserDTO.setPassword("password123");
        testUserDTO.setPhone("555-1234");
        testUserDTO.setRole(ERole.USER);
    }

    @Test
    @DisplayName("Guardar usuario - Debería encriptar password y asignar USER role por defecto")
    void givenUserObject_whenSave_thenReturnSavedUser() {
        // Given
        given(userRepository.findByEmail(anyString())).willReturn(Optional.empty());
        given(userRepository.findByDni(anyString())).willReturn(Optional.empty());
        given(passwordEncoder.encode(anyString())).willReturn("encodedPassword");
        given(userRepository.save(any(User.class))).willReturn(testUser);

        // When
        UserResponseDTO savedUser = userService.save(testUserDTO);

        // Then
        assertThat(savedUser).isNotNull();
        assertThat(savedUser.getName()).isEqualTo("Juan Perez");
        assertThat(savedUser.getRole()).isEqualTo(ERole.USER);
        assertThat(savedUser.getEnabled()).isTrue();
        verify(passwordEncoder, times(1)).encode(anyString());
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("Guardar usuario admin - Debería asignar ADMIN role")
    void givenAdminUser_whenSave_thenReturnUserWithAdminRole() {
        // Given
        testUserDTO.setRole(ERole.ADMIN);
        User adminUser = User.builder()
                .id(1L)
                .name("Juan Perez")
                .dni("12345678")
                .email("juan@test.com")
                .password("encodedPassword")
                .role(ERole.ADMIN)
                .enabled(true)
                .dateC(LocalDate.now())
                .build();

        given(userRepository.findByEmail(anyString())).willReturn(Optional.empty());
        given(userRepository.findByDni(anyString())).willReturn(Optional.empty());
        given(passwordEncoder.encode(anyString())).willReturn("encodedPassword");
        given(userRepository.save(any(User.class))).willReturn(adminUser);

        // When
        UserResponseDTO savedUser = userService.save(testUserDTO);

        // Then
        assertThat(savedUser).isNotNull();
        assertThat(savedUser.getRole()).isEqualTo(ERole.ADMIN);
    }

    @Test
    @DisplayName("Guardar usuario boss - Debería asignar BOSS role")
    void givenBossUser_whenSave_thenReturnUserWithBossRole() {
        // Given
        testUserDTO.setRole(ERole.BOSS);
        User bossUser = User.builder()
                .id(1L)
                .name("Juan Perez")
                .dni("12345678")
                .email("juan@test.com")
                .password("encodedPassword")
                .role(ERole.BOSS)
                .enabled(true)
                .dateC(LocalDate.now())
                .build();

        given(userRepository.findByEmail(anyString())).willReturn(Optional.empty());
        given(userRepository.findByDni(anyString())).willReturn(Optional.empty());
        given(passwordEncoder.encode(anyString())).willReturn("encodedPassword");
        given(userRepository.save(any(User.class))).willReturn(bossUser);

        // When
        UserResponseDTO savedUser = userService.save(testUserDTO);

        // Then
        assertThat(savedUser).isNotNull();
        assertThat(savedUser.getRole()).isEqualTo(ERole.BOSS);
    }

    @Test
    @DisplayName("Guardar usuario con email duplicado - Debería lanzar excepción")
    void givenDuplicateEmail_whenSave_thenThrowException() {
        // Given
        given(userRepository.findByEmail("juan@test.com")).willReturn(Optional.of(testUser));

        // When & Then
        assertThatThrownBy(() -> userService.save(testUserDTO))
                .isInstanceOf(IllegalStateException.class)
                .hasMessage("El email ya está registrado");

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Guardar usuario con DNI duplicado - Debería lanzar excepción")
    void givenDuplicateDni_whenSave_thenThrowException() {
        // Given
        given(userRepository.findByEmail(anyString())).willReturn(Optional.empty());
        given(userRepository.findByDni("12345678")).willReturn(Optional.of(testUser));

        // When & Then
        assertThatThrownBy(() -> userService.save(testUserDTO))
                .isInstanceOf(IllegalStateException.class)
                .hasMessage("El DNI ya está registrado");

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Buscar todos los usuarios - Debería retornar lista de usuarios")
    void givenUsersList_whenFindAll_thenReturnUsersList() {
        // Given
        User user2 = User.builder()
                .id(2L)
                .name("Maria Lopez")
                .dni("87654321")
                .email("maria@test.com")
                .role(ERole.USER)
                .build();

        given(userRepository.findAll()).willReturn(Arrays.asList(testUser, user2));

        // When
        List<UserResponseDTO> users = userService.findAll();

        // Then
        assertThat(users).isNotNull();
        assertThat(users).hasSize(2);
        verify(userRepository, times(1)).findAll();
    }

    @Test
    @DisplayName("Buscar usuario por ID - Debería retornar usuario")
    void givenUserId_whenFindById_thenReturnUser() {
        // Given
        given(userRepository.findById(1L)).willReturn(Optional.of(testUser));

        // When
        UserResponseDTO foundUser = userService.findById(1L);

        // Then
        assertThat(foundUser).isNotNull();
        assertThat(foundUser.getName()).isEqualTo("Juan Perez");
        verify(userRepository, times(1)).findById(1L);
    }

    @Test
    @DisplayName("Buscar usuario por ID inexistente - Debería lanzar excepción")
    void givenNonExistingId_whenFindById_thenThrowException() {
        // Given
        given(userRepository.findById(99L)).willReturn(Optional.empty());

        // When & Then
        assertThatThrownBy(() -> userService.findById(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessage("Usuario no encontrado con id: 99");
    }

    @Test
    @DisplayName("Actualizar usuario - Debería actualizar y retornar usuario")
    void givenUserAndId_whenUpdate_thenReturnUpdatedUser() {
        // Given
        UserUpdateDTO updateDTO = new UserUpdateDTO();
        updateDTO.setName("Juan Perez Actualizado");
        updateDTO.setEmail("juan.nuevo@test.com");
        updateDTO.setPhone("555-9999");

        User updatedUser = User.builder()
                .id(1L)
                .name("Juan Perez Actualizado")
                .dni("12345678")
                .email("juan.nuevo@test.com")
                .phone("555-9999")
                .role(ERole.USER)
                .enabled(true)
                .dateC(LocalDate.now())
                .build();

        given(userRepository.findById(1L)).willReturn(Optional.of(testUser));
        given(userRepository.findByEmail("juan.nuevo@test.com")).willReturn(Optional.empty());
        given(userRepository.save(any(User.class))).willReturn(updatedUser);

        // When
        UserResponseDTO result = userService.update(1L, updateDTO);

        // Then
        assertThat(result).isNotNull();
        assertThat(result.getName()).isEqualTo("Juan Perez Actualizado");
        verify(userRepository, times(1)).findById(1L);
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("Actualizar usuario inexistente - Debería lanzar excepción")
    void givenNonExistingUser_whenUpdate_thenThrowException() {
        // Given
        UserUpdateDTO updateDTO = new UserUpdateDTO();
        updateDTO.setName("Usuario Inexistente");

        given(userRepository.findById(99L)).willReturn(Optional.empty());

        // When & Then
        assertThatThrownBy(() -> userService.update(99L, updateDTO))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessage("Usuario no encontrado con id: 99");

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Eliminar usuario - Debería eliminar correctamente")
    void givenUserId_whenDelete_thenUserIsDeleted() {
        // Given
        given(userRepository.existsById(1L)).willReturn(true);
        willDoNothing().given(userRepository).deleteById(1L);

        // When
        userService.delete(1L);

        // Then
        verify(userRepository, times(1)).deleteById(1L);
    }

    @Test
    @DisplayName("Eliminar usuario inexistente - Debería lanzar excepción")
    void givenNonExistingId_whenDelete_thenThrowException() {
        // Given
        given(userRepository.existsById(99L)).willReturn(false);

        // When & Then
        assertThatThrownBy(() -> userService.delete(99L))
                .isInstanceOf(EntityNotFoundException.class)
                .hasMessage("Usuario no encontrado con id: 99");

        verify(userRepository, never()).deleteById(anyLong());
    }

    @Test
    @DisplayName("Buscar usuario por email - Debería retornar usuario")
    void givenEmail_whenFindByEmail_thenReturnUser() {
        // Given
        given(userRepository.findByEmail("juan@test.com")).willReturn(Optional.of(testUser));

        // When
        UserResponseDTO foundUser = userService.findByEmail("juan@test.com");

        // Then
        assertThat(foundUser).isNotNull();
        assertThat(foundUser.getEmail()).isEqualTo("juan@test.com");
        verify(userRepository, times(1)).findByEmail("juan@test.com");
    }

    @Test
    @DisplayName("Buscar usuario por DNI - Debería retornar usuario")
    void givenDni_whenFindByDni_thenReturnUser() {
        // Given
        given(userRepository.findByDni("12345678")).willReturn(Optional.of(testUser));

        // When
        UserResponseDTO foundUser = userService.findByDni("12345678");

        // Then
        assertThat(foundUser).isNotNull();
        assertThat(foundUser.getDni()).isEqualTo("12345678");
        verify(userRepository, times(1)).findByDni("12345678");
    }

    @Test
    @DisplayName("Buscar usuarios por rol USER - Debería retornar lista")
    void whenFindByRoleUser_thenReturnUsersList() {
        // Given
        List<User> roleUsers = Arrays.asList(testUser);
        given(userRepository.findByRole(ERole.USER)).willReturn(roleUsers);

        // When
        List<UserResponseDTO> result = userService.findByRole(ERole.USER);

        // Then
        assertThat(result).isNotNull();
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getRole()).isEqualTo(ERole.USER);
        verify(userRepository, times(1)).findByRole(ERole.USER);
    }

    @Test
    @DisplayName("Buscar empleados (ADMIN y BOSS) - Debería retornar lista")
    void whenFindEmployees_thenReturnList() {
        // Given
        User adminUser = User.builder()
                .id(2L)
                .name("Admin User")
                .email("admin@test.com")
                .role(ERole.ADMIN)
                .build();

        List<User> employees = Arrays.asList(adminUser);
        given(userRepository.findByRoleIn(anyList())).willReturn(employees);

        // When
        List<UserResponseDTO> result = userService.findEmployees();

        // Then
        assertThat(result).isNotNull();
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getRole()).isEqualTo(ERole.ADMIN);
        verify(userRepository, times(1)).findByRoleIn(anyList());
    }
}
