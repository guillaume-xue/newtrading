package com.newtrading.auth.controller;

import com.newtrading.auth.dto.AuthResponse;
import com.newtrading.auth.dto.LoginRequest;
import com.newtrading.auth.dto.RegisterRequest;
import com.newtrading.auth.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;

/**
 * Contrôleur REST exposant les points d'entrée publics d'authentification locale.
 * <p>
 * Gère l'inscription d'un nouvel utilisateur et la connexion par identifiants (e-mail et mot de passe),
 * en retournant un jeton JWT exploitable sur les endpoints protégés de l'API.
 * </p>
 */
@CrossOrigin(origins = "http://localhost:3000")
@RestController
@RequestMapping("/api/v1/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    /**
     * Inscrit un nouvel utilisateur en mode local et initialise son portefeuille virtuel.
     *
     * @param request informations d'inscription validées (e-mail et mot de passe robuste)
     * @return une réponse HTTP {@code 201 Created} contenant le jeton d'accès et les informations utilisateur
     */
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.register(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Authentifie un utilisateur existant à partir de son e-mail et de son mot de passe.
     *
     * @param request identifiants de connexion validés
     * @return une réponse HTTP {@code 200 OK} contenant le jeton JWT et les informations de session
     */
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }
}
