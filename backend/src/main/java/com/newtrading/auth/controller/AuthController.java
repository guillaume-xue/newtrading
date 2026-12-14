package com.newtrading.auth.controller;

import com.newtrading.auth.dto.AuthResponse;
import com.newtrading.auth.dto.LoginRequest;
import com.newtrading.auth.dto.OAuth2LoginRequest;
import com.newtrading.auth.dto.RegisterRequest;
import com.newtrading.auth.service.AuthService;
import com.newtrading.auth.service.OAuth2Service;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/**
 * Contrôleur REST exposant les points d'entrée publics d'authentification locale et fédérée (OAuth2).
 */
@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final OAuth2Service oAuth2Service;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/oauth2")
    public ResponseEntity<AuthResponse> loginWithOAuth2(@Valid @RequestBody OAuth2LoginRequest request) {
        AuthResponse response = oAuth2Service.authenticate(request);
        return ResponseEntity.ok(response);
    }
}
