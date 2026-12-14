# Vue d'ensemble du Système (System Overview)

## 1. Style d'architecture

Le backend **NewTrading** (`com.newtrading:api`) adopte une architecture **monolithique modulaire** structurée par domaines fonctionnels (*Package by Feature*), complétée par un socle technique transverse (`shared`).

```
com.newtrading
├── auth          # Inscription, authentification JWT, création automatique du portefeuille
├── marketdata    # Clients API externes, cache read-through PostgreSQL/Caffeine, diffusion STOMP
├── portfolio     # Moteur d'ordres (BUY/SELL), calcul du P&L, allocation et courbe d'équité
├── alerts        # Gestion des alertes de prix et évaluation temps réel sur chaque tick
├── notifications # Envoi asynchrone d'e-mails (SendGrid) et notifications push (FCM)
└── shared        # Configuration Spring (Security, Cache, WebSocket), filtres JWT, exceptions globales
```

## 2. Architecture globale et flux entre composants

```mermaid
flowchart TB
    subgraph ClientLayer["Couche Présentation"]
        Web["frontend-web<br/>Next.js 16 / React Native Web"]
    end

    subgraph BackendLayer["Backend API (Spring Boot 3.4 / Java 21)"]
        Security["SecurityFilterChain & JwtAuthenticationFilter"]
        Controllers["REST Controllers<br/>(Auth, MarketData, Order, Alert)"]
        Services["Services Métier<br/>(Auth, MarketDataCache, TradingEngine, Portfolio, Alert)"]
        Broker["STOMP SimpleBroker<br/>(/topic & /user)"]
        Scheduler["MarketDataSimulatorScheduler"]
        Async["Workers @Async<br/>(SendGrid / FCM)"]
    end

    subgraph DataLayer["Persistance & Cache"]
        Caffeine["Cache Mémoire Caffeine<br/>(stockQuote, stockHistory)"]
        Postgres[("PostgreSQL 16<br/>Migrations Flyway V1..V3")]
    end

    subgraph ExternalProviders["Fournisseurs Externes"]
        Polygon["Polygon.io"]
        Finnhub["Finnhub"]
        AlphaVantage["Alpha Vantage"]
    end

    Web <-->|"HTTPS REST (JSON + Bearer JWT)"| Security
    Security --> Controllers
    Controllers --> Services
    Web <-->|"WebSocket / SockJS STOMP (/ws)"| Broker
    Scheduler --> Services
    Services --> Broker
    Services <--> Caffeine
    Services <-->|"Spring Data JPA"| Postgres
    Services -->|"HTTP + Resilience4j"| Polygon
    Services -->|"HTTP + Resilience4j"| Finnhub
    Services -->|"HTTP + Resilience4j"| AlphaVantage
    Services -.-> Async
```

## 3. Responsabilités des modules

### `auth`
* Gestion des comptes utilisateurs (`users`) avec hachage BCrypt des mots de passe.
* Provisionnement atomique d'un portefeuille virtuel (`virtual_portfolios`) doté d'un capital initial de **10 000,00 $** lors de l'inscription.
* Émission et validation des jetons JWT signés (`JwtTokenProvider`).

### `marketdata`
* Intégration multi-fournisseurs (`PolygonStockApiClient`, `FinnhubStockApiClient`, `AlphaVantageStockApiClient`) via l'abstraction `StockApiClient`.
* Cache à deux niveaux (`Caffeine` + table `market_candles` sous PostgreSQL) géré par `MarketDataCacheService`.
* Diffusion temps réel des cotations sur `/topic/market/{symbol}` via `PriceBroadcasterService`.

### `portfolio`
* Exécution transactionnelle d'ordres `BUY` et `SELL` dans `TradingEngineService` avec verrou pessimiste (`PESSIMISTIC_WRITE`) sur le portefeuille.
* Calcul en temps réel des positions nettes, du Prix de Revient Unitaire (PRU), du P&L latent, de la répartition par classe d'actifs (`Actions`, `ETF`, `Crypto`, `Liquidités`) et de la courbe d'équité historique (`PortfolioService`).

### `alerts` & `notifications`
* Évaluation synchrone des alertes actives à chaque cotation diffusée (`AlertService.evaluateQuote`).
* Déclenchement d'une notification STOMP privée sur `/user/queue/alerts` et délégation `@Async` vers `SendGridEmailService` ou `FcmPushService`.

## 4. Stack technique récapitulative

| Couche | Technologie | Version / Détails |
| :--- | :--- | :--- |
| Langage & Runtime | Java | 21 (LTS) |
| Framework Backend | Spring Boot | 3.4.3 (Web, Data JPA, Security, Validation, WebSocket, Cache, AOP) |
| Base de données | PostgreSQL | 16 (avec Flyway pour le versioning du schéma) |
| Cache applicatif | Caffeine | Caches `stockQuote` et `stockHistory` |
| Résilience HTTP | Resilience4j | `2.2.0` (Circuit Breaker, Retry, Rate Limiter) |
| Documentation API | Springdoc OpenAPI & AsyncAPI | OpenAPI 3.0.3 / Swagger UI + AsyncAPI 2.6.0 |
| Frontend Web | Next.js / React Native Web | TypeScript, Zustand, design tokens générés |
