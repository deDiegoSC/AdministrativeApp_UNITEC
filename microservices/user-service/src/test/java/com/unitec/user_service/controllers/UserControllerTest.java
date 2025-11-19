package com.unitec.user_service.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.unitec.user_service.entities.Role;
import com.unitec.user_service.entities.User;
import com.unitec.user_service.services.UserService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.given;
import static org.mockito.BDDMockito.willDoNothing;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(UserController.class)
@DisplayName("UserController Integration Tests")
class UserControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private UserService userService;

    private User testUser;
    private Role roleUser;

    @BeforeEach
    void setUp() {
        roleUser = Role.builder()
                .id(1L)
                .name("ROLE_USER")
                .build();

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
    @DisplayName("POST / - Crear usuario exitosamente")
    void givenUserObject_whenCreateUser_thenReturnCreated() throws Exception {
        // Given
        given(userService.existsByEmailOrDni(any(User.class))).willReturn(false);
        given(userService.save(any(User.class))).willReturn(testUser);

        // When & Then
        mockMvc.perform(post("/")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testUser)))
                .andDo(print())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.name", is("Juan Perez")))
                .andExpect(jsonPath("$.email", is("juan@test.com")))
                .andExpect(jsonPath("$.dni", is("12345678")));
    }

    @Test
    @DisplayName("POST / - Crear usuario con email duplicado")
    void givenDuplicateEmail_whenCreateUser_thenReturnBadRequest() throws Exception {
        // Given
        given(userService.existsByEmailOrDni(any(User.class))).willReturn(true);

        // When & Then
        mockMvc.perform(post("/")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testUser)))
                .andDo(print())
                .andExpect(status().isBadRequest())
                .andExpect(content().string("El email o DNI ya está registrado"));
    }

    @Test
    @DisplayName("GET / - Obtener todos los usuarios")
    void whenGetAllUsers_thenReturnUsersList() throws Exception {
        // Given
        User user2 = User.builder()
                .id(2L)
                .name("Maria Lopez")
                .dni("87654321")
                .email("maria@test.com")
                .build();

        List<User> users = Arrays.asList(testUser, user2);
        given(userService.findAll()).willReturn(users);

        // When & Then
        mockMvc.perform(get("/"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].name", is("Juan Perez")))
                .andExpect(jsonPath("$[1].name", is("Maria Lopez")));
    }

    @Test
    @DisplayName("GET /{id} - Obtener usuario por ID existente")
    void givenUserId_whenGetById_thenReturnUser() throws Exception {
        // Given
        given(userService.findById(1L)).willReturn(Optional.of(testUser));

        // When & Then
        mockMvc.perform(get("/{id}", 1L))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.name", is("Juan Perez")))
                .andExpect(jsonPath("$.email", is("juan@test.com")));
    }

    @Test
    @DisplayName("GET /{id} - Buscar usuario inexistente")
    void givenNonExistingId_whenGetById_thenReturnNotFound() throws Exception {
        // Given
        given(userService.findById(99L)).willReturn(Optional.empty());

        // When & Then
        mockMvc.perform(get("/{id}", 99L))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("PUT /{id} - Actualizar usuario exitosamente")
    void givenUpdatedUser_whenUpdate_thenReturnUpdatedUser() throws Exception {
        // Given
        User updatedUser = User.builder()
                .id(1L)
                .name("Juan Perez Actualizado")
                .email("juan.nuevo@test.com")
                .phone("555-9999")
                .build();

        given(userService.update(any(User.class), eq(1L))).willReturn(Optional.of(updatedUser));

        // When & Then
        mockMvc.perform(put("/{id}", 1L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updatedUser)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Juan Perez Actualizado")))
                .andExpect(jsonPath("$.email", is("juan.nuevo@test.com")));
    }

    @Test
    @DisplayName("PUT /{id} - Actualizar usuario inexistente")
    void givenNonExistingUser_whenUpdate_thenReturnNotFound() throws Exception {
        // Given
        given(userService.update(any(User.class), eq(99L))).willReturn(Optional.empty());

        // When & Then
        mockMvc.perform(put("/{id}", 99L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testUser)))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("DELETE /{id} - Eliminar usuario exitosamente")
    void givenUserId_whenDelete_thenReturnNoContent() throws Exception {
        // Given
        given(userService.findById(1L)).willReturn(Optional.of(testUser));
        willDoNothing().given(userService).delete(1L);

        // When & Then
        mockMvc.perform(delete("/{id}", 1L))
                .andDo(print())
                .andExpect(status().isNoContent());
    }

    @Test
    @DisplayName("DELETE /{id} - Eliminar usuario inexistente")
    void givenNonExistingId_whenDelete_thenReturnNotFound() throws Exception {
        // Given
        given(userService.findById(99L)).willReturn(Optional.empty());

        // When & Then
        mockMvc.perform(delete("/{id}", 99L))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /email/{email} - Buscar usuario por email")
    void givenEmail_whenGetByEmail_thenReturnUser() throws Exception {
        // Given
        given(userService.findByEmail("juan@test.com")).willReturn(Optional.of(testUser));

        // When & Then
        mockMvc.perform(get("/email/{email}", "juan@test.com"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.email", is("juan@test.com")))
                .andExpect(jsonPath("$.name", is("Juan Perez")));
    }

    @Test
    @DisplayName("GET /email/{email} - Email no encontrado")
    void givenNonExistingEmail_whenGetByEmail_thenReturnNotFound() throws Exception {
        // Given
        given(userService.findByEmail("noexiste@test.com")).willReturn(Optional.empty());

        // When & Then
        mockMvc.perform(get("/email/{email}", "noexiste@test.com"))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /dni/{dni} - Buscar usuario por DNI")
    void givenDni_whenGetByDni_thenReturnUser() throws Exception {
        // Given
        given(userService.findByDni("12345678")).willReturn(Optional.of(testUser));

        // When & Then
        mockMvc.perform(get("/dni/{dni}", "12345678"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dni", is("12345678")))
                .andExpect(jsonPath("$.name", is("Juan Perez")));
    }

    @Test
    @DisplayName("GET /dni/{dni} - DNI no encontrado")
    void givenNonExistingDni_whenGetByDni_thenReturnNotFound() throws Exception {
        // Given
        given(userService.findByDni("99999999")).willReturn(Optional.empty());

        // When & Then
        mockMvc.perform(get("/dni/{dni}", "99999999"))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /role/users - Obtener usuarios con solo ROLE_USER")
    void whenGetUsersWithOnlyRoleUser_thenReturnUsersList() throws Exception {
        // Given
        List<User> roleUsers = Arrays.asList(testUser);
        given(userService.findOnlyRoleUsers()).willReturn(roleUsers);

        // When & Then
        mockMvc.perform(get("/role/users"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name", is("Juan Perez")));
    }

    @Test
    @DisplayName("GET /role/employee - Obtener usuarios admin y boss")
    void whenGetAdminAndBossUsers_thenReturnUsersList() throws Exception {
        // Given
        User adminUser = User.builder()
                .id(2L)
                .name("Admin User")
                .email("admin@test.com")
                .build();

        List<User> adminBossUsers = Arrays.asList(adminUser);
        given(userService.findAdminAndBossUsers()).willReturn(adminBossUsers);

        // When & Then
        mockMvc.perform(get("/role/employee"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name", is("Admin User")));
    }
}
