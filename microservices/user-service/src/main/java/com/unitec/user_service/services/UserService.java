package com.unitec.user_service.services;

import com.unitec.user_service.entities.User;

import java.util.List;
import java.util.Optional;

public interface UserService {
    List<User> findAll();
    Optional<User> findById(Long id);
    User save(User user);
    Optional<User> update(User user, Long id);
    void delete(Long id);
    Optional<User> findByEmail(String email);
    Optional<User> findByDni(String dni);
    boolean existsByEmailOrDni(User user);
    List<User> findOnlyRoleUsers();
    List<User> findAdminAndBossUsers();
}