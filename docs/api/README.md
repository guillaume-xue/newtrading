# Documentation de l'API NewTrading

Ce répertoire regroupe la spécification complète des interfaces REST et temps réel (WebSocket / STOMP) du backend **NewTrading** (`com.newtrading:api`), ainsi que les collections de test Postman et les schémas de flux de données.

## Contenu du répertoire

| Fichier | Description |
| :--- | :--- |
| `openapi.yaml` | Spécification **OpenAPI 3.0.3** des endpoints REST (`/auth`, `/api/v1/market`, `/api/v1/portfolio`, `/api/v1/orders`, `/api/v1/alerts`). |
| `asyncapi.yaml` | Spécification **AsyncAPI 2.6.0** des canaux WebSocket / STOMP (`/ws`, `/topic/market/{symbol}`, `/user/queue/alerts`). |
| `data-flow-diagram.md` | Diagrammes de flux de données (Mermaid) : authentification, marché & cache read-through, exécution d'ordres et alertes temps réel. |
| `postman/NewTrading_API.postman_collection.json` | Collection Postman v2.1 couvrant l'ensemble des scénarios REST avec capture automatique du token JWT. |
| `postman/NewTrading_Local.postman_environment.json` | Environnement Postman préconfiguré pour l'exécution locale (`http://localhost:8080`). |

## Accès rapide en local

* **Base URL REST** : `http://localhost:8080`
* **Swagger UI (interactif)** : `http://localhost:8080/swagger-ui/index.html`
* **Spécification JSON générée par Springdoc** : `http://localhost:8080/v3/api-docs`
* **Endpoint WebSocket / STOMP (natif & SockJS)** : `ws://localhost:8080/ws` (ou `http://localhost:8080/ws`)

## Authentification

1. Appelez `POST /auth/register` ou `POST /auth/login` pour obtenir un `token` JWT (`Bearer`).
2. **Requêtes REST** : incluez l'en-tête HTTP `Authorization: Bearer <votre_token>` sur toutes les routes protégées (`/api/v1/portfolio/**`, `/api/v1/orders/**`, `/api/v1/alerts/**`).
3. **Connexion WebSocket STOMP** : passez l'en-tête natif `Authorization: Bearer <votre_token>` dans la trame STOMP `CONNECT` afin d'activer les files privées utilisateur (`/user/queue/alerts`). Les flux publics `/topic/market/{symbol}` restent accessibles en mode anonyme.

## Conventions d'erreurs

Toutes les erreurs applicatives et de validation suivent un format JSON homogène géré par `GlobalExceptionHandler` :

```json
{
  "timestamp": "2026-12-03T09:30:00Z",
  "status": 400,
  "error": "INSUFFICIENT_FUNDS",
  "message": "Solde insuffisant pour exécuter cet achat (Requis : 1500.00000000, Disponible : 1000.00000000)",
  "path": "/api/v1/orders"
}
```
