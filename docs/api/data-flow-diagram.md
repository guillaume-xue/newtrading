# Diagrammes de Flux de Données (DFD) — NewTrading

Ce document formalise les principaux flux de données entre le client Web (`frontend-web`), le backend Spring Boot (`com.newtrading:api`), la base PostgreSQL 16, les fournisseurs de données financières et les services de notification.

---

## 1. Vue d'ensemble des flux du système

```mermaid
flowchart LR
    Client["Client Web (Next.js)"]
    API["Spring Boot REST & STOMP API"]
    Cache["Cache Mémoire (Caffeine)"]
    DB[("PostgreSQL 16")]
    ExtAPI["API Marché Externes<br/>(Polygon / Finnhub / Alpha Vantage)"]
    Notif["Services Asynchrones<br/>(SendGrid Email / FCM Push)"]

    Client <-->|"REST HTTPS + JWT"| API
    Client <-->|"WebSocket STOMP (/ws)"| API
    API <-->|"Lecture / Écriture cache"| Cache
    API <-->|"JPA / Flyway (NUMERIC 18,8)"| DB
    API -->|"HTTP + Resilience4j"| ExtAPI
    API -.->|"@Async"| Notif
```

---

## 2. Flux de données de marché (Cache Read-Through & Anti-triche)

```mermaid
sequenceDiagram
    autonumber
    actor User as Utilisateur (Trade / Screener)
    participant Ctrl as MarketDataController / OrderController
    participant CacheSvc as MarketDataCacheService
    participant PG as PostgreSQL (market_candles)
    participant Ext as StockApiClient (Polygon / Finnhub / AV)

    User->>Ctrl: GET /api/v1/market/history/{symbol}<br/>ou POST /api/v1/orders
    Ctrl->>CacheSvc: getDailyHistory(symbol) / getCertifiedQuoteForExecution(symbol)
    CacheSvc->>PG: findTopByAssetCodeAndTimeframeOrderByOpenTimeDesc(symbol, "1D")

    alt Base PostgreSQL à jour (bougie >= dernière clôture ouvrée)
        PG-->>CacheSvc: Bougies certifiées
        CacheSvc-->>Ctrl: Retour immédiat (0 appel API externe)
    else Base vide ou obsolète
        CacheSvc->>Ext: fetchDailyHistory(symbol) / fetchQuote(symbol)
        alt Succès API externe
            Ext-->>CacheSvc: Données réelles
            CacheSvc->>PG: saveAll(nouvelles bougies)
            CacheSvc-->>Ctrl: Données synchronisées
        else Échec API externe
            alt Anciennes données présentes en base
                CacheSvc-->>Ctrl: Repli sur dernière bougie en base
            else Base vide
                Note over CacheSvc: Exécution d'ordre : rejet HTTP 503 (MARKET_DATA_UNAVAILABLE)<br/>Affichage UI : liste vide (prod) ou repli mémoire (dev)
            end
        end
    end
```

---

## 3. Flux d'exécution d'un ordre de Paper Trading

```mermaid
sequenceDiagram
    autonumber
    actor Trader as Utilisateur Authentifié
    participant OrderCtrl as OrderController
    participant Engine as TradingEngineService
    participant PortfolioRepo as VirtualPortfolioRepository
    participant MarketSvc as MarketDataCacheService
    participant TxRepo as SimulatedTransactionRepository

    Trader->>OrderCtrl: POST /api/v1/orders {assetCode, orderDirection, quantity}
    OrderCtrl->>Engine: executeOrder(userId, request)
    Engine->>PortfolioRepo: findByUserIdWithLock(userId) [SELECT ... FOR UPDATE]
    PortfolioRepo-->>Engine: VirtualPortfolio verrouillé
    Engine->>MarketSvc: getCertifiedQuoteForExecution(assetCode)
    MarketSvc-->>Engine: QuoteDto (prix certifié)

    alt BUY : currentBalance >= executionPrice * quantity
        Engine->>PortfolioRepo: Décrémente currentBalance et sauvegarde
        Engine->>TxRepo: save(SimulatedTransaction BUY)
        Engine-->>OrderCtrl: SimulatedTransaction (HTTP 201)
    else SELL : position nette détenue >= quantity
        Engine->>TxRepo: calculatePositionNetQuantity(portfolioId, assetCode)
        Engine->>PortfolioRepo: Incrémente currentBalance et sauvegarde
        Engine->>TxRepo: save(SimulatedTransaction SELL)
        Engine-->>OrderCtrl: SimulatedTransaction (HTTP 201)
    else Solde ou position insuffisant
        Engine-->>OrderCtrl: BusinessException (HTTP 400)
    end
```

---

## 4. Flux temps réel WebSocket et évaluation des alertes

```mermaid
sequenceDiagram
    autonumber
    participant Scheduler as MarketDataSimulatorScheduler
    participant Broadcaster as PriceBroadcasterService
    participant Broker as STOMP SimpleBroker (/topic & /user)
    participant AlertSvc as AlertService
    participant AsyncNotif as SendGridEmailService / FcmPushService
    actor Client as Client Web abonné

    Scheduler->>Broadcaster: broadcastQuote(quote)
    Broadcaster->>Broker: convertAndSend("/topic/market/" + symbol, quote)
    Broker-->>Client: Trame MESSAGE (QuoteDto)

    Broadcaster->>AlertSvc: evaluateQuote(quote)
    alt Alerte active franchie (ABOVE / BELOW)
        AlertSvc->>AlertSvc: Marque isTriggered = true en base
        AlertSvc->>Broker: convertAndSendToUser(userId, "/queue/alerts", alertDto)
        Broker-->>Client: Notification privée STOMP
        AlertSvc-)AsyncNotif: sendPriceAlertEmail(...) / sendPriceAlertPush(...)
    end
```
