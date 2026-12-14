# Modèle Conceptuel et Logique de Données (MCD / MLD)

## 1. Diagramme Entité-Association (MCD / MLD)

```mermaid
erDiagram
    USERS ||--|| VIRTUAL_PORTFOLIOS : "possède (1:1)"
    USERS ||--o{ ALERTS : "configure (1:N)"
    VIRTUAL_PORTFOLIOS ||--o{ SIMULATED_TRANSACTIONS : "enregistre (1:N)"

    USERS {
        uuid id PK
        varchar email UK "NOT NULL"
        varchar password_hash "NULLABLE (OAuth2)"
        varchar auth_provider "NOT NULL (LOCAL, GOOGLE...)"
        varchar oauth_id UK "NULLABLE"
        timestamptz created_at "NOT NULL"
    }

    VIRTUAL_PORTFOLIOS {
        uuid id PK
        uuid user_id FK, UK "NOT NULL -> users(id)"
        numeric initial_balance "NUMERIC(18,8) NOT NULL"
        numeric current_balance "NUMERIC(18,8) NOT NULL"
        timestamptz created_at "NOT NULL"
    }

    SIMULATED_TRANSACTIONS {
        uuid id PK
        uuid portfolio_id FK "NOT NULL -> virtual_portfolios(id)"
        varchar asset_code "VARCHAR(12) NOT NULL"
        varchar order_direction "VARCHAR(4) NOT NULL (BUY | SELL)"
        numeric quantity "NUMERIC(18,8) NOT NULL"
        numeric execution_price "NUMERIC(18,8) NOT NULL"
        timestamptz executed_at "NOT NULL"
    }

    ALERTS {
        uuid id PK
        uuid user_id FK "NOT NULL -> users(id)"
        varchar asset_code "VARCHAR(12) NOT NULL"
        numeric target_price "NUMERIC(18,8) NOT NULL"
        varchar trigger_condition "VARCHAR(10) NOT NULL (ABOVE | BELOW)"
        varchar notification_channel "VARCHAR(10) NOT NULL (EMAIL | PUSH | IN_APP)"
        boolean is_triggered "BOOLEAN NOT NULL DEFAULT FALSE"
        timestamptz created_at "NOT NULL"
    }

    MARKET_CANDLES {
        uuid id PK
        varchar asset_code "VARCHAR(12) NOT NULL"
        varchar timeframe "VARCHAR(5) NOT NULL (ex: 1D)"
        timestamptz open_time "NOT NULL"
        numeric open_price "NUMERIC(18,8) NOT NULL"
        numeric high_price "NUMERIC(18,8) NOT NULL"
        numeric low_price "NUMERIC(18,8) NOT NULL"
        numeric close_price "NUMERIC(18,8) NOT NULL"
        numeric volume "NUMERIC(18,8) NOT NULL"
        timestamptz created_at "NOT NULL"
    }
```

## 2. Description des tables et contraintes

### `users`
* Stocke l'identité des utilisateurs de la plateforme.
* Contrainte d'unicité sur `email` et `oauth_id`.
* `password_hash` est nullable pour permettre l'authentification via fournisseur externe (`auth_provider`).

### `virtual_portfolios`
* Relation stricte `1:1` avec `users` (`user_id` unique avec clé étrangère).
* `initial_balance` conserve le capital de départ (permettant le calcul exact de la performance globale).
* `current_balance` reflète les liquidités disponibles en temps réel après chaque ordre `BUY` ou `SELL`.

### `simulated_transactions`
* Journal immuable (*append-only*) de tous les ordres exécutés sur un portefeuille.
* La position nette détenue sur un actif est calculée par agrégation algébrique (`SUM(CASE WHEN order_direction = 'BUY' THEN quantity ELSE -quantity END)`), garantissant qu'aucune désynchronisation entre un solde de position et l'historique des ordres n'est possible.

### `alerts`
* Règles de surveillance de prix configurées par utilisateur.
* L'indicateur `is_triggered` évite les déclenchements multiples d'une même alerte une fois le seuil franchi.

### `market_candles`
* Référentiel local des chandeliers OHLCV synchronisés depuis les fournisseurs externes.
* Contrainte d'unicité composite `uq_market_candles_record (asset_code, timeframe, open_time)` empêchant tout doublon lors des synchronisations incrémentales.

## 3. Historique des migrations Flyway

| Version | Script | Objet |
| :--- | :--- | :--- |
| `V1` | `V1__init_schema.sql` | Création des tables `users`, `virtual_portfolios`, `simulated_transactions`, `alerts` et contraintes référentielles. |
| `V2` | `V2__add_indexes.sql` | Ajout des index composites de performance pour les requêtes de portefeuille, transactions et alertes actives. |
| `V3` | `V3__create_market_candles.sql` | Création de la table `market_candles`, de la contrainte unique `(asset_code, timeframe, open_time)` et de l'index `idx_candles_lookup`. |
