package com.unitec.user_service.config;

import com.unitec.user_service.entities.ERole;
import com.unitec.user_service.entities.User;
import com.unitec.user_service.repositories.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Garantiza que siempre exista un empleado con el rol más alto (BOSS).
 * Se ejecuta en cada arranque y es idempotente: si la BD está vacía lo crea;
 * si ya existe (por email) NO toca su contraseña, solo asegura rol/estado.
 */
@Component
@Profile("!test")
public class DefaultAdminInitializer implements ApplicationRunner {

    private static final Logger logger = LoggerFactory.getLogger(DefaultAdminInitializer.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.default-admin.email:dediegosc@gmail.com}")
    private String email;

    @Value("${app.default-admin.password:admin09}")
    private String password;

    @Value("${app.default-admin.name:Administrador UNITEC}")
    private String name;

    @Value("${app.default-admin.dni:00000000}")
    private String dni;

    public DefaultAdminInitializer(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        userRepository.findByEmail(email).ifPresentOrElse(existing -> {
            boolean changed = false;
            if (existing.getRole() != ERole.BOSS) { existing.setRole(ERole.BOSS); changed = true; }
            if (!Boolean.TRUE.equals(existing.getEnabled())) { existing.setEnabled(true); changed = true; }
            if (!Boolean.TRUE.equals(existing.getEmailVerified())) { existing.setEmailVerified(true); changed = true; }
            if (changed) {
                userRepository.save(existing);
                logger.info("Usuario administrador {} actualizado (rol BOSS, habilitado, verificado)", email);
            }
        }, () -> {
            if (userRepository.findByDni(dni).isPresent()) {
                logger.warn("No se creó el administrador por defecto: el DNI {} ya pertenece a otro usuario", dni);
                return;
            }
            userRepository.save(User.builder()
                    .name(name)
                    .dni(dni)
                    .email(email)
                    .password(passwordEncoder.encode(password))
                    .role(ERole.BOSS)
                    .enabled(true)
                    .emailVerified(true)
                    .build());
            logger.info("Usuario administrador por defecto creado: {} (rol BOSS)", email);
        });
    }
}
