package com.unitec.user_service.controllers;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.unitec.user_service.dto.UserDTO;
import com.unitec.user_service.dto.UserResponseDTO;
import com.unitec.user_service.dto.UserUpdateDTO;
import com.unitec.user_service.entities.ERole;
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

import static org.hamcrest.Matchers.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.BDDMockito.*;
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

    private UserDTO testUserDTO;
    private UserResponseDTO testUserResponse;

    @BeforeEach
    void setUp() {
        testUserDTO = new UserDTO();
        testUserDTO.setName("Juan Perez");
        testUserDTO.setDni("12345678");
        testUserDTO.setEmail("juan@test.com");
        testUserDTO.setPassword("password123");
        testUserDTO.setPhone("555-1234");
        testUserDTO.setRole(ERole.USER);

        testUserResponse = UserResponseDTO.builder()
                .id(1L)
                .name("Juan Perez")
                .dni("12345678")
                .email("juan@test.com")
                .phone("555-1234")
                .enabled(true)
                .role(ERole.USER)
                .dateC(LocalDate.now())
                .build();
    }

    @Test
    @DisplayName("POST / - Crear usuario exitosamente")
    void givenUserObject_whenCreateUser_thenReturnCreated() throws Exception {
        // Given
        given(userService.save(any(UserDTO.class))).willReturn(testUserResponse);

        // When & Then
        mockMvc.perform(post("/")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testUserDTO)))
                .andDo(print())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id", is(1)))
                .andExpect(jsonPath("$.name", is("Juan Perez")))
                .andExpect(jsonPath("$.email", is("juan@test.com")))
                .andExpect(jsonPath("$.dni", is("12345678")))
                .andExpect(jsonPath("$.role", is("USER")));
    }

    @Test
    @DisplayName("POST / - Crear usuario con email duplicado")
    void givenDuplicateEmail_whenCreateUser_thenReturnBadRequest() throws Exception {
        // Given
        given(userService.save(any(UserDTO.class)))
                .willThrow(new IllegalStateException("El email ya está registrado"));

        // When & Then
        mockMvc.perform(post("/")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(testUserDTO)))
                .andDo(print())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("El email ya está registrado")));
    }

    @Test
    @DisplayName("GET / - Obtener todos los usuarios")
    void whenGetAllUsers_thenReturnUsersList() throws Exception {
        // Given
        UserResponseDTO user2 = UserResponseDTO.builder()
                .id(2L)
                .name("Maria Lopez")
                .dni("87654321")
                .email("maria@test.com")
                .role(ERole.USER)
                .build();

        List<UserResponseDTO> users = Arrays.asList(testUserResponse, user2);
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
        given(userService.findById(1L)).willReturn(testUserResponse);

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
        given(userService.findById(99L))
                .willThrow(new jakarta.persistence.EntityNotFoundException("Usuario no encontrado con id: 99"));

        // When & Then
        mockMvc.perform(get("/{id}", 99L))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("PUT /{id} - Actualizar usuario exitosamente")
    void givenUpdatedUser_whenUpdate_thenReturnUpdatedUser() throws Exception {
        // Given
        UserUpdateDTO updateDTO = new UserUpdateDTO();
        updateDTO.setName("Juan Perez Actualizado");
        updateDTO.setEmail("juan.nuevo@test.com");
        updateDTO.setPhone("555-9999");

        UserResponseDTO updatedResponse = UserResponseDTO.builder()
                .id(1L)
                .name("Juan Perez Actualizado")
                .dni("12345678")
                .email("juan.nuevo@test.com")
                .phone("555-9999")
                .enabled(true)
                .role(ERole.USER)
                .dateC(LocalDate.now())
                .build();

        given(userService.update(eq(1L), any(UserUpdateDTO.class))).willReturn(updatedResponse);

        // When & Then
        mockMvc.perform(put("/{id}", 1L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateDTO)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Juan Perez Actualizado")))
                .andExpect(jsonPath("$.email", is("juan.nuevo@test.com")));
    }

    @Test
    @DisplayName("PUT /{id} - Actualizar usuario inexistente")
    void givenNonExistingUser_whenUpdate_thenReturnNotFound() throws Exception {
        // Given
        UserUpdateDTO updateDTO = new UserUpdateDTO();
        updateDTO.setName("Test");

        given(userService.update(eq(99L), any(UserUpdateDTO.class)))
                .willThrow(new jakarta.persistence.EntityNotFoundException("Usuario no encontrado con id: 99"));

        // When & Then
        mockMvc.perform(put("/{id}", 99L)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateDTO)))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("DELETE /{id} - Eliminar usuario exitosamente")
    void givenUserId_whenDelete_thenReturnNoContent() throws Exception {
        // Given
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
        willThrow(new jakarta.persistence.EntityNotFoundException("Usuario no encontrado con id: 99"))
                .given(userService)
                .delete(99L);

        // When & Then
        mockMvc.perform(delete("/{id}", 99L))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /email/{email} - Buscar usuario por email")
    void givenEmail_whenGetByEmail_thenReturnUser() throws Exception {
        // Given
        given(userService.findByEmail("juan@test.com")).willReturn(testUserResponse);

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
        given(userService.findByEmail("noexiste@test.com"))
                .willThrow(new jakarta.persistence.EntityNotFoundException("Usuario no encontrado con email: noexiste@test.com"));

        // When & Then
        mockMvc.perform(get("/email/{email}", "noexiste@test.com"))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /dni/{dni} - Buscar usuario por DNI")
    void givenDni_whenGetByDni_thenReturnUser() throws Exception {
        // Given
        given(userService.findByDni("12345678")).willReturn(testUserResponse);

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
        given(userService.findByDni("99999999"))
                .willThrow(new jakarta.persistence.EntityNotFoundException("Usuario no encontrado con DNI: 99999999"));

        // When & Then
        mockMvc.perform(get("/dni/{dni}", "99999999"))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("GET /role/users - Obtener usuarios con solo ROLE_USER")
    void whenGetUsersWithOnlyRoleUser_thenReturnUsersList() throws Exception {
        // Given
        List<UserResponseDTO> roleUsers = Arrays.asList(testUserResponse);
        given(userService.findByRole(ERole.USER)).willReturn(roleUsers);

        // When & Then
        mockMvc.perform(get("/role/users"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name", is("Juan Perez")))
                .andExpect(jsonPath("$[0].role", is("USER")));
    }

    @Test
    @DisplayName("GET /role/employee - Obtener usuarios admin y boss")
    void whenGetAdminAndBossUsers_thenReturnUsersList() throws Exception {
        // Given
        UserResponseDTO adminUser = UserResponseDTO.builder()
                .id(2L)
                .name("Admin User")
                .email("admin@test.com")
                .role(ERole.ADMIN)
                .build();

        List<UserResponseDTO> adminBossUsers = Arrays.asList(adminUser);
        given(userService.findEmployees()).willReturn(adminBossUsers);

        // When & Then
        mockMvc.perform(get("/role/employee"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name", is("Admin User")))
                .andExpect(jsonPath("$[0].role", is("ADMIN")));
    }
}
