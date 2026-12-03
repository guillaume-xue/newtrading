# Architecture de Sécurité et Flux d'Authentification

## 1. Modèle de sécurité

L'API repose sur une architecture **stateless** (sans session HTTP côté serveur, `SessionCreationPolicy.STATELESS`) sécurisée par **Spring Security** et des jetons **JWT (JSON Web Token)** signés en HMAC-SHA (`JJWT 0.12.6`).

### Politique d'accès des routes (`SecurityConfig`)

| Motif d'URL | Accès | Raison |
| :--- | :--- | :--- |
| `/auth/**` | `permitAll()` | Endpoints publics d'inscription et de connexion. |
| `/api/v1/market/**` | `permitAll()` | Consultation publique des cotations, historiques et screener. |
| `/ws/**` | `permitAll()` | Handshake HTTP/SockJS initial ; l'authentification STOMP est contrôlée au niveau de la trame `CONNECT`. |
| `/v3/api-docs/**`, `/swagger-ui/**` | `permitAll()` | Documentation interactive OpenAPI. |
| `/api/v1/portfolio/**`, `/api/v1/orders/**`, `/api/v1/alerts/**` | `authenticated()` | Ressources privées nécessitant un JWT valide (`ROLE_USER`). |

## 2. Séquence d'inscription et de connexion

```mermaid
sequenceDiagram
    autonumber
    actor User as Utilisateur
    participant AuthCtrl as AuthController
    participant AuthSvc as AuthService
    participant UserRepo as UserRepository
    participant PortfolioRepo as VirtualPortfolioRepository
    participant JwtProvider as JwtTokenProvider

    User->>AuthCtrl: POST /auth/register {email, password}
    AuthCtrl->>AuthSvc: register(request)
    AuthSvc->>UserRepo: existsByEmail(email)
    alt E-mail déjà enregistré
        AuthSvc-->>AuthCtrl: BusinessException (HTTP 400 EMAIL_ALREADY_EXISTS)
    else Nouvel utilisateur
        AuthSvc->>UserRepo: save(User avec BCryptPasswordEncoder)
        AuthSvc->>PortfolioRepo: save(VirtualPortfolio 10 000.00 $)
        AuthSvc->>JwtProvider: generateToken(userId, email)
        JwtProvider-->>AuthSvc: JWT signé
        AuthSvc-->>AuthCtrl: AuthResponse(token, userId, email) [HTTP 201]
    end
```

## 3. Validation des requêtes REST et WebSocket STOMP

### Pipeline HTTP (`JwtAuthenticationFilter`)
1. Extraction de l'en-tête `Authorization: Bearer <token>`.
2. Validation de la signature cryptographique et de la date d'expiration via `JwtTokenProvider.validateToken(token)`.
3. Extraction de `userId` (`sub` ou claim dédié) et `email`, puis injection d'un `UsernamePasswordAuthenticationToken` dans le `SecurityContextHolder`.

### Pipeline WebSocket STOMP (`WebSocketConfig`)
1. Un `ChannelInterceptor` intercepte la trame STOMP `CONNECT` sur le canal entrant client.
2. Si un en-tête natif `Authorization: Bearer <token>` valide est présent, la session WebSocket est associée à l'utilisateur authentifié (`ROLE_USER`), permettant le routage Spring vers `/user/queue/alerts`.
3. Si l'en-tête est absent ou invalide, la session bascule sur un `AnonymousAuthenticationToken` (`ROLE_ANONYMOUS`) : le client peut recevoir les cotations publiques sur `/topic/market/{symbol}`, mais ne reçoit aucune notification privée.

## 4. Bonnes pratiques de déploiement

* Le secret de signature JWT (`JWT_SECRET`) doit être injecté par variable d'environnement en production (minimum 256 bits) et ne jamais être commité dans `application.yml`.
* Les mots de passe sont exclusivement stockés sous forme d'empreinte **BCrypt** et ne sont jamais journalisés ni retournés dans les DTOs.
