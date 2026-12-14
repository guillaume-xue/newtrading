# Guide de Déploiement et d'Exploitation — NewTrading (V1)

Ce guide décrit le déploiement de la plateforme **NewTrading** (backend Spring Boot, base de données PostgreSQL 16 et application web Next.js), la gestion des profils Spring et la configuration des variables d'environnement.

---

## 1. Architecture de déploiement

```mermaid
flowchart LR
    User["Navigateur Client"]
    Web["Frontend Web<br/>(Next.js - Port 3000)"]
    API["Backend API<br/>(Spring Boot 3.4 / Java 21 - Port 8080)"]
    DB[("PostgreSQL 16<br/>(Volume persistant - Port 5432)")]
    Ext["Fournisseurs Marché & Notif<br/>(Polygon / Finnhub / Alpha Vantage / SendGrid / FCM)"]

    User --> Web
    Web -->|"REST HTTPS & WS/STOMP"| API
    API -->|"JDBC / Flyway"| DB
    API -->|"HTTPS"| Ext
```

---

## 2. Déploiement via Docker Compose

### Démarrage complet (Base de données + Backend)

Depuis la racine du dépôt :

```bash
docker-compose up -d --build
```

### Démarrage de la base de données seule (développement local)

```bash
docker-compose up -d postgres
```

### Vérification de l'état des services

```bash
docker-compose ps
docker-compose logs -f api
```

---

## 3. Profils Spring Boot (`dev`, `prod`, `test`)

| Profil | Activation | Base de données | Comportement spécifique |
| :--- | :--- | :--- | :--- |
| **`dev`** (défaut) | Actif par défaut dans `pom.xml` / `application.yml` | PostgreSQL local (`localhost:5432`) | Logs détaillés, repli mémoire autorisable pour l'affichage UI (`fallback.enabled`), Swagger UI actif. |
| **`prod`** | `-Dspring-boot.run.profiles=prod` ou `SPRING_PROFILES_ACTIVE=prod` | PostgreSQL distant / conteneurisé | Repli synthétique strictement désactivé (`application.marketdata.fallback.enabled=false`), secrets obligatoires par variables d'environnement. |
| **`test`** | `@ActiveProfiles("test")` | H2 en mémoire (mode compatibilité PostgreSQL) | Exécution des tests unitaires et d'intégration avec WireMock pour simuler les API externes. |

---

## 4. Catalogue des variables d'environnement

### Backend (`backend/`)

| Variable | Obligatoire | Exemple / Défaut | Description |
| :--- | :---: | :--- | :--- |
| `SPRING_PROFILES_ACTIVE` | Oui (prod) | `prod` | Profil Spring actif (`dev` ou `prod`). |
| `SPRING_DATASOURCE_URL` | Oui | `jdbc:postgresql://localhost:5432/newtrading` | URL JDBC de la base PostgreSQL 16. |
| `SPRING_DATASOURCE_USERNAME` | Oui | `newtrading` | Utilisateur PostgreSQL. |
| `SPRING_DATASOURCE_PASSWORD` | Oui | `********` | Mot de passe PostgreSQL. |
| `JWT_SECRET` | Oui (prod) | Clé aléatoire >= 256 bits | Secret HMAC-SHA utilisé pour signer et vérifier les jetons JWT. |
| `JWT_EXPIRATION_MS` | Non | `86400000` (24h) | Durée de validité des jetons JWT en millisecondes. |
| `POLYGON_API_KEY` | Recommandé | `pk_...` | Clé API Polygon.io pour les cotations et historiques journaliers. |
| `FINNHUB_API_KEY` | Optionnel | `...` | Clé API Finnhub (fournisseur secondaire / complémentaire). |
| `ALPHA_VANTAGE_API_KEY` | Optionnel | `...` | Clé API Alpha Vantage (fournisseur de secours). |
| `MARKETDATA_FALLBACK_ENABLED` | Non | `false` | Active ou désactive le repli mémoire UI lorsque la base et l'API externe sont indisponibles. |
| `SENDGRID_API_KEY` | Optionnel | `SG....` | Clé API SendGrid pour l'envoi des alertes de prix par e-mail. |

### Frontend Web (`frontend-web/`)

| Variable | Obligatoire | Exemple / Défaut | Description |
| :--- | :---: | :--- | :--- |
| `NEXT_PUBLIC_API_URL` | Oui | `http://localhost:8080` | URL de base de l'API REST Spring Boot. |
| `NEXT_PUBLIC_WS_URL` | Oui | `ws://localhost:8080/ws` | URL du endpoint WebSocket / STOMP. |

---

## 5. Build manuel de production

### Backend (JAR exécutable & image Docker)

```bash
cd backend
./mvnw clean package -DskipTests
docker build -t newtrading-api:1.0.0 .
```

### Frontend Web (Build Next.js)

```bash
cd frontend-web
node build-tokens.mjs
npm ci
npm run build
npm run start
```

---

## 6. Checklist avant mise en production V1

- [ ] `SPRING_PROFILES_ACTIVE=prod` et `MARKETDATA_FALLBACK_ENABLED=false` configurés.
- [ ] `JWT_SECRET` généré aléatoirement (minimum 32 caractères) et absent du dépôt Git.
- [ ] Migrations Flyway (`V1` à `V3`) appliquées sans erreur au démarrage de Spring Boot.
- [ ] Clés API financières (`POLYGON_API_KEY`) valides et quotas vérifiés.
- [ ] Sauvegardes automatiques configurées sur le volume PostgreSQL.
