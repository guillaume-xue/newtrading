# Stratégie d'Indexation et Verrouillage PostgreSQL

## 1. Index définis sur le schéma

| Table | Index / Contrainte | Colonnes | Justification & Requête cible |
| :--- | :--- | :--- | :--- |
| `users` | PK + Unique | `id`, `email`, `oauth_id` | Authentification rapide par e-mail ou identifiant OAuth2. |
| `virtual_portfolios` | PK + Unique FK | `id`, `user_id` | Accès direct au portefeuille d'un utilisateur et support du verrou pessimiste par `user_id`. |
| `simulated_transactions` | Index composite | `(portfolio_id, executed_at DESC)` | Affichage paginé de l'historique des transactions (`findByPortfolioIdOrderByExecutedAtDesc`) sans tri en mémoire. |
| `simulated_transactions` | Index composite | `(portfolio_id, asset_code, order_direction)` | Calcul rapide de la position nette d'un actif avant une vente (`calculatePositionNetQuantity`) et agrégation des positions ouvertes (`findActiveHoldingsByPortfolioId`). |
| `alerts` | Index composite | `(asset_code, is_triggered)` | Filtrage instantané des alertes actives lors de l'arrivée d'un tick sur un symbole (`evaluateQuote`). |
| `alerts` | Index FK | `(user_id)` | Listage des alertes d'un utilisateur dans l'interface (`findByUserId`). |
| `market_candles` | Unique + Index | `(asset_code, timeframe, open_time DESC)` (`idx_candles_lookup`) | Vérification de fraîcheur (`findTopByAssetCodeAndTimeframeOrderByOpenTimeDesc`) et chargement chronologique des graphiques (`findByAssetCodeAndTimeframeOrderByOpenTimeAsc`). |

## 2. Stratégie de concurrence et verrouillage

### Verrou pessimiste sur le portefeuille (`PESSIMISTIC_WRITE`)
Lors de l'exécution d'un ordre dans `TradingEngineService.executeOrder`, le portefeuille est chargé via :

```java
VirtualPortfolio portfolio = portfolioRepository.findByUserIdWithLock(userId)
```

Ce repository exécute un `SELECT ... FOR UPDATE` au niveau de la ligne `virtual_portfolios` correspondante :
* **Prévention de la double dépense** : deux ordres `BUY` soumis simultanément par le même utilisateur sont sérialisés au niveau PostgreSQL ; le second attend la validation du premier et évalue son solde sur la valeur à jour.
* **Prévention de la vente à découvert accidentelle** : deux ordres `SELL` concurrents sur le même actif ne peuvent pas consommer la même quantité disponible.
* **Niveau d'isolation** : `@Transactional(isolation = Isolation.READ_COMMITTED)` combiné au verrou ligne explicite offre un compromis optimal entre débit et cohérence stricte sans risque d'interblocage (*deadlock*) multi-tables, puisque `virtual_portfolios` est systématiquement verrouillé en premier.

## 3. Choix des types numériques

Toutes les colonnes monétaires et de volume (`initial_balance`, `current_balance`, `quantity`, `execution_price`, `target_price`, `open_price`, `high_price`, `low_price`, `close_price`, `volume`) utilisent `NUMERIC(18, 8)` :
* **18 chiffres significatifs au total**, dont **8 décimales** : permet de représenter aussi bien des montants élevés en devises fiduciaires que des fractions de crypto-actifs (satoshis / wei) sans erreur d'arrondi binaire.
