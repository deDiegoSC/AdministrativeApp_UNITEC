package com.unitec.user_service.repositories;

import com.unitec.user_service.entities.ERole;
import com.unitec.user_service.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByDni(String dni);

    List<User> findByRole(ERole role);

    List<User> findByRoleIn(List<ERole> roles);

    @Query("SELECT COUNT(u) FROM User u WHERE u.enabled = :enabled")
    long countByEnabledStatus(@Param("enabled") Boolean enabled);

    Optional<User> findByVerificationToken(String token);
}
