package com.unitec.user_service.controllers;

import com.unitec.user_service.entities.User;
import com.unitec.user_service.services.UserService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
public class UserController {

    private final Logger logger= LoggerFactory.getLogger(UserController.class);

    @Autowired
    private UserService service;

    @PostMapping
    public ResponseEntity<?> create(@RequestBody User user) {
        logger.info("En el metodo de UserController: create: {}",user);
        if (service.existsByEmailOrDni(user)) {
            return ResponseEntity.badRequest().body("El email o DNI ya está registrado");
        }
        return new ResponseEntity<>(service.save(user), HttpStatus.CREATED);
        }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody User user) {
        logger.info("En el metodo de UserController: update: {}",user);
        return service.update(user, id)
                .map(userUpdated -> ResponseEntity.status(HttpStatus.OK).body(userUpdated))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }
    @GetMapping
    public List<User> getAll() {
        logger.info("En el metodo de UserController: getAll");
        return service.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<User> getById(@PathVariable Long id) {
        logger.info("En el metodo de UserController: getById: {}",id);
        return service.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }


    @GetMapping("/email/{email}")
    public ResponseEntity<User> getByEmail(@PathVariable String email) {
        logger.info("En el metodo de UserController: getByEmail (para el login): {}",email);
        System.out.println(email);
        return service.findByEmail(email)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/dni/{dni}")
    public ResponseEntity<User> getByDni(@PathVariable String dni) {
        logger.info("En el metodo de UserController: getByDni: {}",dni);
        return service.findByDni(dni)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (service.findById(id).isPresent()) {
            service.delete(id);
            logger.info("En el metodo de UserController: delete: {}",id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
    @GetMapping("/role/users")
    public ResponseEntity<List<User>> getUsersWithOnlyRoleUser() {
        logger.info("En el metodo de UserController: getUsersWithOnlyRoleUser");
        List<User> users = service.findOnlyRoleUsers();
        return ResponseEntity.ok(users);
    }

    @GetMapping("/role/employee")
    public ResponseEntity<List<User>> getAdminAndBossUsers() {
        logger.info("En el metodo de UserController: getAdminAndBossUsers");
        List<User> users = service.findAdminAndBossUsers();
        return ResponseEntity.ok(users);
    }

}