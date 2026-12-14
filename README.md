# NewTrading

Plateforme full-stack de **paper trading** et d'analyse de marché en temps réel, permettant de simuler des achats et ventes d'actions, d'ETF et de crypto-actifs avec des cotations certifiées, un suivi de performance (P&L, courbe d'équité, allocation) et des alertes de prix.

---

## Architecture du dépôt

```text
newtrading/
├── backend/          # API REST & WebSocket STOMP (Java 21, Spring Boot 3.4, PostgreSQL 16, Flyway)
├── frontend-web/     # Application Web (Next.js, React Native Web, TypeScript, Design Tokens Figma)
├── frontend-mobile/  # Application Mobile (React Native / Expo — en pause pour la V1 Web)
├── docs/             # Documentation technique complète (API, Architecture, Déploiement, Frontend, Figma)
├── CONTRIBUTING.md   # Règles de contribution et standards de qualité
└── docker-compose.yml
```

---

## Stack technique

* **Backend** : Java 21, Spring Boot 3.4.3 (Web, Data JPA, Security, Validation, WebSocket/STOMP, Cache Caffeine), Resilience4j, JJWT, Springdoc OpenAPI, JaCoCo.
* **Base de données** : PostgreSQL 16 (migrations SQL versionnées avec Flyway, types financiers `NUMERIC(18,8)`).
* **Fournisseurs de données marché** : Polygon.io, Finnhub, Alpha Vantage (cache *read-through* PostgreSQL + Caffeine).
* **Frontend Web** : Next.js (App Router), React Native Web, TypeScript, Zustand, client STOMP (`@stomp/stompjs`), tokens générés depuis Figma.

---

## Prérequis

* **Java 21** (JDK 21) et Maven Wrapper (`./mvnw`)
* **Node.js 20+** et `npm`
* **Docker** et **Docker Compose** (pour PostgreSQL 16 et l'exécution conteneurisée)

---

## Démarrage rapide en local

### 1. Lancer la base de données PostgreSQL

Depuis la racine du projet :

```bash
docker-compose up -d postgres
```

### 2. Démarrer le backend (`backend/`)

```bash
cd backend
./mvnw spring-boot:run
```

* **API REST** : `http://localhost:8080`
* **Swagger UI** : `http://localhost:8080/swagger-ui/index.html`
* **Endpoint WebSocket / STOMP** : `ws://localhost:8080/ws`

### 3. Démarrer le frontend Web (`frontend-web/`)

```bash
cd frontend-web
npm install
npm run dev
```

* **Application Web** : `http://localhost:3000`
* **Bac à sable Design System** : `http://localhost:3000/playground`

---

## Tests et couverture de code

### Backend (JUnit 5, Spring Boot Test, WireMock & JaCoCo)

```bash
cd backend
./mvnw test
```

Le rapport de couverture HTML JaCoCo est généré dans `backend/target/site/jacoco/index.html`.

### Frontend Web

```bash
cd frontend-web
npm run lint
npm run build
```

---

## Documentation détaillée

### Interfaces & Architecture
* **Documentation API (OpenAPI, AsyncAPI, Postman, Flux de données)** : [`docs/api/README.md`](docs/api/README.md)
* **Architecture & Base de données (MCD/MLD, Indexation, Sécurité, ADR)** : [`docs/architecture/README.md`](docs/architecture/README.md)
* **Stratégie de Tests & Couverture JaCoCo** : [`docs/architecture/testing-strategy.md`](docs/architecture/testing-strategy.md)

### Frontend, Design System & Déploiement
* **Architecture Frontend Web** : [`docs/frontend/web-architecture.md`](docs/frontend/web-architecture.md)
* **Design System & Tokens Figma** : [`docs/figma/README.md`](docs/figma/README.md)
* **Guide de Déploiement & Variables d'Environnement (V1)** : [`docs/deployment/deployment-guide.md`](docs/deployment/deployment-guide.md)

### Sous-projets & Contribution
* **Documentation Frontend Web** : [`frontend-web/README.md`](frontend-web/README.md)
* **Guide de contribution** : [`CONTRIBUTING.md`](CONTRIBUTING.md)
