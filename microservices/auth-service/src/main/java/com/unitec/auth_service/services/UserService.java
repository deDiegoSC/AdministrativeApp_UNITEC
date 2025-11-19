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
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class UserService implements UserDetailsService {
    private final Logger logger= LoggerFactory.getLogger(UserService.class);
    @Autowired
    private WebClient.Builder client;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        logger.info("Entrando metodo de UserService(Auth): loadUserByUsername con el email {}", email);
        Map<String, String> params = new HashMap<>();
        params.put("email",email);
        try {
            User user = client.build().get().uri("/email/{email}", params)
                    .accept(MediaType.APPLICATION_JSON)
                    .retrieve()
                    .bodyToMono(User.class)
                    .block();
            List<GrantedAuthority> roles = user.getRoles()
                    .stream()
                    .map(role -> new SimpleGrantedAuthority(role.getName()))
                    .collect(Collectors.toList());
            org.springframework.security.core.userdetails.User userDet=
            new org.springframework.security.core.userdetails.User(
                    user.getEmail()
                    ,user.getPassword()
                    ,user.getEnabled()
                    ,true
                    ,true
                    ,true
                    ,roles);
            logger.info("Se realizo el login con exito: {}",user);
            return userDet;
        } catch (WebClientResponseException e) {
            String error="Usuario no encontrado con email: " + email;
            logger.error(error);
            throw new UsernameNotFoundException(error);
        }
    }
}