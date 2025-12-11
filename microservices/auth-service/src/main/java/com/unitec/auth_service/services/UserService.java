package com.unitec.auth_service.services;

import com.unitec.auth_service.models.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import com.unitec.auth_service.security.CustomUserDetails;//AGFREGADO ULTIMO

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
                    .uri("/email/{email}", params)  // ⭐ Sin /users/ al inicio
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .bodyToMono(User.class)
                    .block();

            if (user == null) {
                throw new UsernameNotFoundException("Usuario no encontrado con email: " + email);
            }

            if (user.getPassword() == null || user.getPassword().isEmpty()) {
                logger.error("Password es null o vacío para usuario: {}", email);
                throw new UsernameNotFoundException("Error en la configuración del usuario");
            }

            List<GrantedAuthority> authorities = new ArrayList<>();
            if (user.getRole() != null) {
                authorities.add(new SimpleGrantedAuthority("ROLE_" + user.getRole()));
            }

            /*org.springframework.security.core.userdetails.User userDetails =
                    new org.springframework.security.core.userdetails.User(
                            user.getEmail(),
                            user.getPassword(),
                            user.getEnabled(),
                            true,
                            true,
                            true,
                            authorities
                    );

            logger.info("Se realizo el login con exito: {} con rol: {}", user.getEmail(), user.getRole());
            return userDetails;*/
            CustomUserDetails userDetails = new CustomUserDetails(//CAMBIOO
                    user.getEmail(),
                    user.getPassword(),
                    user.getEnabled(),
                    true,
                    true,
                    true,
                    authorities,
                    user.getId()
            );

            logger.info("Se realizo el login con exito: {} (ID: {})", user.getEmail(), user.getId());
            return userDetails;

        } catch (Exception e) {
            String error = "Error al cargar usuario: " + e.getMessage();
            logger.error(error, e);
            throw new UsernameNotFoundException(error);
        }
    }

}
