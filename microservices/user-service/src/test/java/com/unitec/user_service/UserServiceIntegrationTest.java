package com.unitec.user_service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.unitec.user_service.entities.Role;
import com.unitec.user_service.entities.User;
import com.unitec.user_service.repositories.RoleRepository;
import com.unitec.user_service.repositories.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultHandlers.print;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
@DisplayName("UserService Full Integration Tests")
class UserServiceIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RoleRepository roleRepository;

    private Role roleUser;
    private Role roleAdmin;

    @BeforeEach
    void setUp() {
        // Limpiar base de datos
        userRepository.deleteAll();
        roleRepository.deleteAll();

        // Crear roles
        roleUser = roleRepository.save(Role.builder()
                .name("ROLE_USER")
                .build());

        roleAdmin = roleRepository.save(Role.builder()
                .name("ROLE_ADMIN")
                .build());

        Role roleBoss = roleRepository.save(Role.builder()
                .name("ROLE_BOSS")
                .build());
    }

    @Test
    @DisplayName("Flujo completo: Crear, Actualizar, Buscar y Eliminar usuario")
    void testCompleteUserLifecycle() throws Exception {
        // 1. Crear usuario
        User newUser = User.builder()
                .name("Carlos Martinez")
                .dni("11223344")
                .email("carlos@test.com")
                .password("password123")
                .phone("555-5555")
                .admin(false)
                .boss(false)
                .dateC(LocalDate.now())
                .build();

        String createResponse = mockMvc.perform(post("/")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newUser)))
                .andDo(print())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name", is("Carlos Martinez")))
                .andExpect(jsonPath("$.email", is("carlos@test.com")))
                .andReturn()
                .getResponse()
                .getContentAsString();

        User createdUser = objectMapper.readValue(createResponse, User.class);
        Long userId = createdUser.getId();

        // 2. Buscar por ID
        mockMvc.perform(get("/{id}", userId))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Carlos Martinez")));

        // 3. Buscar por email
        mockMvc.perform(get("/email/{email}", "carlos@test.com"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dni", is("11223344")));

        // 4. Actualizar usuario
        User updateData = User.builder()
                .name("Carlos Martinez Actualizado")
                .email("carlos@test.com")
                .phone("555-9999")
                .enabled(true)
                .build();

        mockMvc.perform(put("/{id}", userId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateData)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Carlos Martinez Actualizado")));

        // 5. Eliminar usuario
        mockMvc.perform(delete("/{id}", userId))
                .andDo(print())
                .andExpect(status().isNoContent());

        // 6. Verificar que fue eliminado
        mockMvc.perform(get("/{id}", userId))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Validación: No permitir emails o DNI duplicados")
    void givenDuplicateEmailOrDni_whenCreateUser_thenReturnBadRequest() throws Exception {
        // Crear primer usuario
        User user1 = User.builder()
                .name("Usuario Uno")
                .dni("99887766")
                .email("usuario1@test.com")
                .password("pass123")
                .phone("555-1111")
                .build();

        mockMvc.perform(post("/")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(user1)))
                .andExpect(status().isCreated());

        // Intentar crear usuario con mismo email
        User user2 = User.builder()
                .name("Usuario Dos")
                .dni("11111111")
                .email("usuario1@test.com") // Email duplicado
                .password("pass123")
                .phone("555-2222")
                .build();

        mockMvc.perform(post("/")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(user2)))
                .andDo(print())
                .andExpect(status().isBadRequest())
                .andExpect(content().string("El email o DNI ya está registrado"));
    }

    @Test
    @DisplayName("Buscar usuarios solo con ROLE_USER")
    void whenFindOnlyRoleUsers_thenReturnCorrectUsers() throws Exception {
        // Crear usuario normal
        User normalUser = User.builder()
                .name("Usuario Normal")
                .dni("11111111")
                .email("normal@test.com")
                .password("pass123")
                .phone("555-1111")
                .admin(false)
                .boss(false)
                .build();

        mockMvc.perform(post("/")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(normalUser)))
                .andExpect(status().isCreated());

        // Crear usuario admin
        User adminUser = User.builder()
                .name("Usuario Admin")
                .dni("22222222")
                .email("admin@test.com")
                .password("pass123")
                .phone("555-2222")
                .admin(true)
                .boss(false)
                .build();

        mockMvc.perform(post("/")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adminUser)))
                .andExpect(status().isCreated());

        // Buscar solo usuarios con ROLE_USER
        mockMvc.perform(get("/role/users"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name", is("Usuario Normal")));
    }
}
