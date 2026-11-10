package com.unitec.user_service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.unitec.user_service.dto.UserDTO;
import com.unitec.user_service.dto.UserResponseDTO;
import com.unitec.user_service.dto.UserUpdateDTO;
import com.unitec.user_service.entities.ERole;
import com.unitec.user_service.repositories.UserRepository;
import com.unitec.user_service.services.EmailService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.*;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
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

    @MockBean
    private EmailService emailService;

    @BeforeEach
    void setUp() {
        userRepository.deleteAll();
    }

    @Test
    @WithMockUser
    @DisplayName("Flujo completo: Crear, Actualizar, Buscar y Eliminar usuario")
    void testCompleteUserLifecycle() throws Exception {
        UserDTO newUser = new UserDTO();
        newUser.setName("Carlos Martinez");
        newUser.setDni("11223344");
        newUser.setEmail("carlos@test.com");
        newUser.setPassword("password123");
        newUser.setPhone("955555555");
        newUser.setRole(ERole.USER);

        String createResponse = mockMvc.perform(post("/")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(newUser)))
                .andDo(print())
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name", is("Carlos Martinez")))
                .andExpect(jsonPath("$.email", is("carlos@test.com")))
                .andExpect(jsonPath("$.role", is("USER")))
                .andReturn()
                .getResponse()
                .getContentAsString();

        UserResponseDTO createdUser = objectMapper.readValue(createResponse, UserResponseDTO.class);
        Long userId = createdUser.getId();

        mockMvc.perform(get("/{id}", userId))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Carlos Martinez")));

        mockMvc.perform(get("/email/{email}", "carlos@test.com"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.dni", is("11223344")));

        UserUpdateDTO updateData = new UserUpdateDTO();
        updateData.setName("Carlos Martinez Actualizado");
        updateData.setPhone("955599999");

        mockMvc.perform(put("/{id}", userId)
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(updateData)))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name", is("Carlos Martinez Actualizado")));

        mockMvc.perform(delete("/{id}", userId)
                        .with(csrf()))
                .andDo(print())
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/{id}", userId))
                .andDo(print())
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser
    @DisplayName("Validación: No permitir emails o DNI duplicados")
    void givenDuplicateEmailOrDni_whenCreateUser_thenReturnBadRequest() throws Exception {
        UserDTO user1 = new UserDTO();
        user1.setName("Usuario Uno");
        user1.setDni("99887766");
        user1.setEmail("usuario1@test.com");
        user1.setPassword("pass123");
        user1.setPhone("955511111");
        user1.setRole(ERole.USER);

        mockMvc.perform(post("/")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(user1)))
                .andExpect(status().isCreated());

        UserDTO user2 = new UserDTO();
        user2.setName("Usuario Dos");
        user2.setDni("11111111");
        user2.setEmail("usuario1@test.com");
        user2.setPassword("pass123");
        user2.setPhone("955522222");
        user2.setRole(ERole.USER);

        mockMvc.perform(post("/")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(user2)))
                .andDo(print())
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message", is("El email ya está registrado")));
    }

    @Test
    @WithMockUser
    @DisplayName("Buscar usuarios solo con ROLE_USER")
    void whenFindOnlyRoleUsers_thenReturnCorrectUsers() throws Exception {
        UserDTO normalUser = new UserDTO();
        normalUser.setName("Usuario Normal");
        normalUser.setDni("11111111");
        normalUser.setEmail("normal@test.com");
        normalUser.setPassword("pass123");
        normalUser.setPhone("955511111");
        normalUser.setRole(ERole.USER);

        mockMvc.perform(post("/")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(normalUser)))
                .andExpect(status().isCreated());

        UserDTO adminUser = new UserDTO();
        adminUser.setName("Usuario Admin");
        adminUser.setDni("22222222");
        adminUser.setEmail("admin@test.com");
        adminUser.setPassword("pass123");
        adminUser.setPhone("955522222");
        adminUser.setRole(ERole.ADMIN);

        mockMvc.perform(post("/")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adminUser)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/role/USER"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].name", is("Usuario Normal")))
                .andExpect(jsonPath("$[0].role", is("USER")));
    }

    @Test
    @WithMockUser
    @DisplayName("Buscar empleados (ADMIN y BOSS)")
    void whenFindEmployees_thenReturnCorrectUsers() throws Exception {
        UserDTO normalUser = new UserDTO();
        normalUser.setName("Usuario Normal");
        normalUser.setDni("11111111");
        normalUser.setEmail("normal@test.com");
        normalUser.setPassword("pass123");
        normalUser.setPhone("955511111");
        normalUser.setRole(ERole.USER);

        mockMvc.perform(post("/")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(normalUser)))
                .andExpect(status().isCreated());

        UserDTO adminUser = new UserDTO();
        adminUser.setName("Usuario Admin");
        adminUser.setDni("22222222");
        adminUser.setEmail("admin@test.com");
        adminUser.setPassword("pass123");
        adminUser.setPhone("955522222");
        adminUser.setRole(ERole.ADMIN);

        mockMvc.perform(post("/")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(adminUser)))
                .andExpect(status().isCreated());

        UserDTO bossUser = new UserDTO();
        bossUser.setName("Usuario Boss");
        bossUser.setDni("33333333");
        bossUser.setEmail("boss@test.com");
        bossUser.setPassword("pass123");
        bossUser.setPhone("955533333");
        bossUser.setRole(ERole.BOSS);

        mockMvc.perform(post("/")
                        .with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bossUser)))
                .andExpect(status().isCreated());

        mockMvc.perform(get("/employees"))
                .andDo(print())
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[*].role", containsInAnyOrder("ADMIN", "BOSS")));
    }
}
