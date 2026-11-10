package com.unitec.auth_service.services;

import com.unitec.auth_service.models.User;
import com.unitec.auth_service.security.CustomUserDetails;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.*;

@Service
public class UserService implements UserDetailsService {
    private final Logger logger = LoggerFactory.getLogger(UserService.class);

    @Autowired
    private WebClient.Builder client;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        logger.info("Entrando metodo de UserService(Auth): loadUserByUsername con el email {}", email);

        Map<String, String> params = new HashMap<>();
        params.put("email", email);

        try {
            User user = client.build()
                    .get()
                    .uri("/email/{email}", params)
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .bodyToMono(User.class)
                    .block();

            if (user == null) {
                throw new UsernameNotFoundException("Usuario no encontrado con email: " + email);
            }

            // ========== VALIDACIÓN DE EMAIL VERIFICADO ==========
            if (user.getEmailVerified() != null && !user.getEmailVerified()) {
                logger.error("Intento de login con email no verificado: {}", email);
                throw new DisabledException("Debes verificar tu correo electrónico antes de iniciar sesión. Revisa tu bandeja de entrada.");
            }
            // =====================================================

            if (user.getPassword() == null || user.getPassword().isEmpty()) {
                logger.error("Password es null o vacío para usuario: {}", email);
                throw new UsernameNotFoundException("Error en la configuración del usuario");
            }

            List<GrantedAuthority> authorities = new ArrayList<>();
            if (user.getRole() != null) {
                authorities.add(new SimpleGrantedAuthority("ROLE_" + user.getRole()));
            }

            CustomUserDetails userDetails = new CustomUserDetails(
                    user.getEmail(),
                    user.getPassword(),
                    user.getEnabled(),
                    true,
                    true,
                    true,
                    authorities,
                    user.getId(),
                    user.getName()
            );

            logger.info("Se realizo el login con exito: {} (ID: {})", user.getEmail(), user.getId());
            return userDetails;

        } catch (DisabledException e) {
            // Re-lanzamos la excepción de email no verificado
            throw e;
        } catch (Exception e) {
            String error = "Error al cargar usuario: " + e.getMessage();
            logger.error(error, e);
            throw new UsernameNotFoundException(error);
        }
    }
}
