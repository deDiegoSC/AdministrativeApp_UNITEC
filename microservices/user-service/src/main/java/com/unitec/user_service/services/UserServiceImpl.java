package com.unitec.user_service.services;

import com.unitec.user_service.entities.Role;
import com.unitec.user_service.entities.User;
import com.unitec.user_service.repositories.RoleRepository;
import com.unitec.user_service.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;


@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository repository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private RoleRepository roleRepository;

    @Transactional(readOnly = true)
    @Override
    public boolean existsByEmailOrDni(User user) {

        Optional<User> existingEmail = repository.findByEmail(user.getEmail());
        if (existingEmail.isPresent() && !existingEmail.get().getId().equals(user.getId())) {
            return true;
        }

        Optional<User> existingDni = repository.findByDni(user.getDni());
        if (existingDni.isPresent() && !existingDni.get().getId().equals(user.getId())) {
            return true;
        }

        return false;
    }

    @Transactional
    @Override
    public User save(User user) {
        user.setPassword(passwordEncoder.encode(user.getPassword()));
        user.setRoles(getRoleList(user));
        user.setEnabled(true);
        return repository.save(user);
    }



    @Override
    @Transactional
    public Optional<User> update(User user, Long id) {
        Optional<User> userOptional = this.findById(id);
        /*if (userOptional.isEmpty()) {
            return Optional.empty();*/
        return userOptional.map(userDb ->{
            userDb.setName(user.getName());
            userDb.setEmail(user.getEmail());
            userDb.setPhone(user.getPhone());
            if (user.getEnabled() == null) {
                userDb.setEnabled(true);
            } else {
                userDb.setEnabled(user.getEnabled());
            }
            userDb.setRoles(getRoleList(user));
            return Optional.of(repository.save(userDb));
        }).orElseGet(Optional::empty);
    }


    @Transactional(readOnly = true)
    @Override
    public List<User> findAll() {
        return (List<User>) repository.findAll();
    }

    @Transactional(readOnly = true)
    @Override
    public Optional<User> findById(Long id) {
        return repository.findById(id);
    }

    @Transactional
    @Override
    public void delete(Long id) {
        repository.deleteById(id);
    }

    @Transactional(readOnly = true)
    @Override
    public Optional<User> findByDni(String dni) {
        return repository.findByDni(dni);
    }

    @Transactional(readOnly = true)
    @Override
    public Optional<User> findByEmail(String email) {
        return repository.findByEmail(email);
    }

    private List<Role> getRoleList(User user) {
        List<Role> roles = new ArrayList<>();
        Optional<Role> roleOptional = roleRepository.findByName("ROLE_USER");
        roleOptional.ifPresent(role -> roles.add(role)); //roles::add
        if (user.isAdmin()){
            Optional<Role> adminRoleOp= roleRepository.findByName("ROLE_ADMIN");
            adminRoleOp.ifPresent(roles::add);
        }
        if (user.isBoss()){
            Optional<Role> adminRoleOp= roleRepository.findByName("ROLE_BOSS");
            adminRoleOp.ifPresent(roles::add);
        }
        return roles;
    }
    @Transactional(readOnly = true)
    @Override
    public List<User> findOnlyRoleUsers() {
        return repository.findUsersByRoleUser();
    }

    @Transactional(readOnly = true)
    @Override
    public List<User> findAdminAndBossUsers() {
        return repository.findAdminAndBossUsersOrderedByRole();
    }

}