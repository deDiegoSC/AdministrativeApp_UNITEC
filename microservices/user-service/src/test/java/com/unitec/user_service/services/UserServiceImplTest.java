package com.unitec.user_service.services;

import com.unitec.user_service.entities.Role;
import com.unitec.user_service.entities.User;
import com.unitec.user_service.repositories.RoleRepository;
import com.unitec.user_service.repositories.UserRepository;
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

    @Mock
    private RoleRepository roleRepository;

    @InjectMocks
    private UserServiceImpl userService;

    private User testUser;
    private Role roleUser;
    private Role roleAdmin;
    private Role roleBoss;

    @BeforeEach
    void setUp() {
        // Configurar roles de prueba
        roleUser = Role.builder()
                .id(1L)
                .name("ROLE_USER")
                .build();

        roleAdmin = Role.builder()
                .id(2L)
                .name("ROLE_ADMIN")
                .build();

        roleBoss = Role.builder()
                .id(3L)
                .name("ROLE_BOSS")
                .build();

        // Configurar usuario de prueba
        testUser = User.builder()
                .id(1L)
                .name("Juan Perez")
                .dni("12345678")
                .email("juan@test.com")
                .password("password123")
                .phone("555-1234")
                .enabled(true)
                .admin(false)
                .boss(false)
                .dateC(LocalDate.now())
                .roles(Arrays.asList(roleUser))
                .build();
    }

    @Test
    @DisplayName("Guardar usuario - Debería encriptar password y asignar ROLE_USER")
    void givenUserObject_whenSave_thenReturnSavedUser() {
        // Given
        given(passwordEncoder.encode(anyString())).willReturn("encodedPassword");
        given(roleRepository.findByName("ROLE_USER")).willReturn(Optional.of(roleUser));
        given(userRepository.save(any(User.class))).willReturn(testUser);

        // When
        User savedUser = userService.save(testUser);

        // Then
        assertThat(savedUser).isNotNull();
        assertThat(savedUser.getEnabled()).isTrue();
        verify(passwordEncoder, times(1)).encode(anyString());
        verify(roleRepository, times(1)).findByName("ROLE_USER");
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("Guardar usuario admin - Debería asignar ROLE_USER y ROLE_ADMIN")
    void givenAdminUser_whenSave_thenReturnUserWithAdminRole() {
        // Given
        testUser.setAdmin(true);
        given(passwordEncoder.encode(anyString())).willReturn("encodedPassword");
        given(roleRepository.findByName("ROLE_USER")).willReturn(Optional.of(roleUser));
        given(roleRepository.findByName("ROLE_ADMIN")).willReturn(Optional.of(roleAdmin));
        given(userRepository.save(any(User.class))).willReturn(testUser);

        // When
        User savedUser = userService.save(testUser);

        // Then
        assertThat(savedUser).isNotNull();
        verify(roleRepository, times(1)).findByName("ROLE_USER");
        verify(roleRepository, times(1)).findByName("ROLE_ADMIN");
    }

    @Test
    @DisplayName("Guardar usuario boss - Debería asignar ROLE_USER y ROLE_BOSS")
    void givenBossUser_whenSave_thenReturnUserWithBossRole() {
        // Given
        testUser.setBoss(true);
        given(passwordEncoder.encode(anyString())).willReturn("encodedPassword");
        given(roleRepository.findByName("ROLE_USER")).willReturn(Optional.of(roleUser));
        given(roleRepository.findByName("ROLE_BOSS")).willReturn(Optional.of(roleBoss));
        given(userRepository.save(any(User.class))).willReturn(testUser);

        // When
        User savedUser = userService.save(testUser);

        // Then
        assertThat(savedUser).isNotNull();
        verify(roleRepository, times(1)).findByName("ROLE_USER");
        verify(roleRepository, times(1)).findByName("ROLE_BOSS");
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
                .build();

        given(userRepository.findAll()).willReturn(Arrays.asList(testUser, user2));

        // When
        List<User> users = userService.findAll();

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
        Optional<User> foundUser = userService.findById(1L);

        // Then
        assertThat(foundUser).isPresent();
        assertThat(foundUser.get().getName()).isEqualTo("Juan Perez");
        verify(userRepository, times(1)).findById(1L);
    }

    @Test
    @DisplayName("Buscar usuario por ID inexistente - Debería retornar Optional vacío")
    void givenNonExistingId_whenFindById_thenReturnEmpty() {
        // Given
        given(userRepository.findById(99L)).willReturn(Optional.empty());

        // When
        Optional<User> foundUser = userService.findById(99L);

        // Then
        assertThat(foundUser).isEmpty();
        verify(userRepository, times(1)).findById(99L);
    }

    @Test
    @DisplayName("Actualizar usuario - Debería actualizar y retornar usuario")
    void givenUserAndId_whenUpdate_thenReturnUpdatedUser() {
        // Given
        User updatedData = User.builder()
                .name("Juan Perez Actualizado")
                .email("juan.nuevo@test.com")
                .phone("555-9999")
                .enabled(true)
                .admin(false)
                .boss(false)
                .build();

        given(userRepository.findById(1L)).willReturn(Optional.of(testUser));
        given(roleRepository.findByName("ROLE_USER")).willReturn(Optional.of(roleUser));
        given(userRepository.save(any(User.class))).willReturn(testUser);

        // When
        Optional<User> result = userService.update(updatedData, 1L);

        // Then
        assertThat(result).isPresent();
        verify(userRepository, times(1)).findById(1L);
        verify(userRepository, times(1)).save(any(User.class));
    }

    @Test
    @DisplayName("Actualizar usuario inexistente - Debería retornar Optional vacío")
    void givenNonExistingUser_whenUpdate_thenReturnEmpty() {
        // Given
        User updatedData = User.builder()
                .name("Usuario Inexistente")
                .build();

        given(userRepository.findById(99L)).willReturn(Optional.empty());

        // When
        Optional<User> result = userService.update(updatedData, 99L);

        // Then
        assertThat(result).isEmpty();
        verify(userRepository, times(1)).findById(99L);
        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    @DisplayName("Eliminar usuario - Debería eliminar correctamente")
    void givenUserId_whenDelete_thenUserIsDeleted() {
        // Given
        willDoNothing().given(userRepository).deleteById(1L);

        // When
        userService.delete(1L);

        // Then
        verify(userRepository, times(1)).deleteById(1L);
    }

    @Test
    @DisplayName("Buscar usuario por email - Debería retornar usuario")
    void givenEmail_whenFindByEmail_thenReturnUser() {
        // Given
        given(userRepository.findByEmail("juan@test.com")).willReturn(Optional.of(testUser));

        // When
        Optional<User> foundUser = userService.findByEmail("juan@test.com");

        // Then
        assertThat(foundUser).isPresent();
        assertThat(foundUser.get().getEmail()).isEqualTo("juan@test.com");
        verify(userRepository, times(1)).findByEmail("juan@test.com");
    }

    @Test
    @DisplayName("Buscar usuario por DNI - Debería retornar usuario")
    void givenDni_whenFindByDni_thenReturnUser() {
        // Given
        given(userRepository.findByDni("12345678")).willReturn(Optional.of(testUser));

        // When
        Optional<User> foundUser = userService.findByDni("12345678");

        // Then
        assertThat(foundUser).isPresent();
        assertThat(foundUser.get().getDni()).isEqualTo("12345678");
        verify(userRepository, times(1)).findByDni("12345678");
    }

    @Test
    @DisplayName("Verificar existencia por email - Email ya existe, debería retornar true")
    void givenExistingEmail_whenExistsByEmailOrDni_thenReturnTrue() {
        // Given
        User newUser = User.builder()
                .id(2L)
                .email("juan@test.com")
                .dni("99999999")
                .build();

        given(userRepository.findByEmail("juan@test.com")).willReturn(Optional.of(testUser));

        // When
        boolean exists = userService.existsByEmailOrDni(newUser);

        // Then
        assertThat(exists).isTrue();
        verify(userRepository, times(1)).findByEmail("juan@test.com");
    }

    @Test
    @DisplayName("Verificar existencia por DNI - DNI ya existe, debería retornar true")
    void givenExistingDni_whenExistsByEmailOrDni_thenReturnTrue() {
        // Given
        User newUser = User.builder()
                .id(2L)
                .email("nuevo@test.com")
                .dni("12345678")
                .build();

        given(userRepository.findByEmail("nuevo@test.com")).willReturn(Optional.empty());
        given(userRepository.findByDni("12345678")).willReturn(Optional.of(testUser));

        // When
        boolean exists = userService.existsByEmailOrDni(newUser);

        // Then
        assertThat(exists).isTrue();
        verify(userRepository, times(1)).findByDni("12345678");
    }

    @Test
    @DisplayName("Verificar existencia - Usuario nuevo, debería retornar false")
    void givenNewUser_whenExistsByEmailOrDni_thenReturnFalse() {
        // Given
        User newUser = User.builder()
                .email("nuevo@test.com")
                .dni("99999999")
                .build();

        given(userRepository.findByEmail("nuevo@test.com")).willReturn(Optional.empty());
        given(userRepository.findByDni("99999999")).willReturn(Optional.empty());

        // When
        boolean exists = userService.existsByEmailOrDni(newUser);

        // Then
        assertThat(exists).isFalse();
    }

    @Test
    @DisplayName("Verificar mismo usuario actualizado - Debería retornar false")
    void givenSameUserUpdate_whenExistsByEmailOrDni_thenReturnFalse() {
        // Given
        given(userRepository.findByEmail("juan@test.com")).willReturn(Optional.of(testUser));
        given(userRepository.findByDni("12345678")).willReturn(Optional.of(testUser));

        // When
        boolean exists = userService.existsByEmailOrDni(testUser);

        // Then
        assertThat(exists).isFalse();
    }

    @Test
    @DisplayName("Buscar usuarios con solo ROLE_USER - Debería retornar lista")
    void whenFindOnlyRoleUsers_thenReturnUsersList() {
        // Given
        List<User> roleUsers = Arrays.asList(testUser);
        given(userRepository.findUsersByRoleUser()).willReturn(roleUsers);

        // When
        List<User> result = userService.findOnlyRoleUsers();

        // Then
        assertThat(result).isNotNull();
        assertThat(result).hasSize(1);
        verify(userRepository, times(1)).findUsersByRoleUser();
    }

    @Test
    @DisplayName("Buscar usuarios admin y boss - Debería retornar lista ordenada")
    void whenFindAdminAndBossUsers_thenReturnOrderedList() {
        // Given
        User adminUser = User.builder()
                .id(2L)
                .name("Admin User")
                .roles(Arrays.asList(roleAdmin))
                .build();

        List<User> adminBossUsers = Arrays.asList(adminUser);
        given(userRepository.findAdminAndBossUsersOrderedByRole()).willReturn(adminBossUsers);

        // When
        List<User> result = userService.findAdminAndBossUsers();

        // Then
        assertThat(result).isNotNull();
        assertThat(result).hasSize(1);
        verify(userRepository, times(1)).findAdminAndBossUsersOrderedByRole();
    }
}
