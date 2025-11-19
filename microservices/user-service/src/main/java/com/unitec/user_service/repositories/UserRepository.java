package com.unitec.user_service.repositories;

import com.unitec.user_service.entities.User;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.CrudRepository;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends CrudRepository<User, Long> {
    Optional<User> findByEmail(String email);
    Optional<User> findByDni(String dni);

    @Query("SELECT DISTINCT u FROM User u JOIN u.roles r " +
            "WHERE r.name = 'ROLE_USER' " +
            "AND u.id NOT IN " +
            "(SELECT u2.id FROM User u2 JOIN u2.roles r2 " +
            "WHERE r2.name IN ('ROLE_ADMIN', 'ROLE_BOSS'))")
    List<User> findUsersByRoleUser();

    @Query("SELECT DISTINCT u FROM User u JOIN u.roles r " +
            "WHERE r.name IN ('ROLE_ADMIN', 'ROLE_BOSS') " +
            "ORDER BY CASE WHEN EXISTS " +
            "(SELECT 1 FROM User u2 JOIN u2.roles r2 " +
            "WHERE u2.id = u.id AND r2.name = 'ROLE_BOSS') " +
            "THEN 0 ELSE 1 END, u.name ASC")
    List<User> findAdminAndBossUsersOrderedByRole();
}
