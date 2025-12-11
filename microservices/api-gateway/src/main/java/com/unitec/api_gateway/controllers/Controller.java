package com.unitec.api_gateway.controllers;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.*;

import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

@RestController
public class Controller {

    @GetMapping("/authorized")
    public Map<String, Object> authorized(
            @RequestParam String code,
            @AuthenticationPrincipal Jwt jwt) {

        Map<String, Object> response = new HashMap<>();
        response.put("code", code);

        if (jwt != null) {
            response.put("token", jwt.getTokenValue());
            // --- AGREGAR ESTO ---
            response.put("userId", jwt.getClaim("userId")); // Ojo: debe llamarse igual que en Auth-Service
            // --------------------
            response.put("email", jwt.getClaimAsString("email"));
            response.put("roles", jwt.getClaimAsStringList("roles"));
        }

        return response;
    }

    @GetMapping("/user/info")
    public Map<String, Object> userInfo(@AuthenticationPrincipal Jwt jwt) {
        if (jwt == null) {
            return Collections.singletonMap("error", "No authenticated");
        }

        Map<String, Object> userInfo = new HashMap<>();
        // --- AGREGAR ESTO ---
        userInfo.put("userId", jwt.getClaim("userId"));
        // --------------------
        userInfo.put("email", jwt.getClaimAsString("email"));
        userInfo.put("roles", jwt.getClaimAsStringList("roles"));
        userInfo.put("sub", jwt.getSubject());

        return userInfo;
    }

    @PostMapping("/logout")
    public Map<String, String> logout() {
        return Collections.singletonMap("logout", "Ok");
    }
}