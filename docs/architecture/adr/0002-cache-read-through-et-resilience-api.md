# ADR-0002 : Stratégie de cache Read-Through (Caffeine + PostgreSQL) et règle Anti-Triche

* **Statut** : Accepté
* **Date** : Novembre 2026
* **Décideurs** : Architecture Backend NewTrading

## Contexte

Les API externes de données financières (Polygon.io, Finnhub, Alpha Vantage) imposent des quotas stricts de requêtes par minute et des latences réseau variables. Par ailleurs, la crédibilité du simulateur de paper trading exige qu'aucun ordre ne soit exécuté sur des prix fictifs ou générés aléatoirement.

## Décision

1. **Architecture de cache à deux niveaux (`MarketDataCacheService`)** :
   * **Niveau 1 (Mémoire)** : cache **Caffeine** (`stockQuote`, `stockHistory`) avec synchronisation (`sync = true`) pour absorber les rafales de requêtes UI (Screener, cotation courante).
   * **Niveau 2 (Persistance)** : table PostgreSQL `market_candles` agissant comme cache *read-through* durable. Si la dernière bougie en base couvre la dernière séance boursière ouvrée (en tenant compte des week-ends UTC), aucun appel HTTP externe n'est émis.
2. **Résilience externe** : encadrer les clients HTTP externes avec **Resilience4j** (Circuit Breaker et Retry) et repli sur les données historiques déjà persistées en base en cas d'indisponibilité temporaire du fournisseur.
3. **Règle stricte Anti-Triche (`getCertifiedQuoteForExecution`)** :
   * Le repli mémoire synthétique (`generateFallbackCandles` / `generateFallbackQuote`) est strictement réservé à l'affichage UI en mode développement (`application.marketdata.fallback.enabled=true`) et désactivé en production.
   * Pour l'exécution d'un ordre (`TradingEngineService`), seule une cotation réelle certifiée (PostgreSQL à jour, API externe en direct, ou dernière clôture réelle en base) est autorisée. À défaut, l'ordre est rejeté avec une erreur HTTP `503 SERVICE_UNAVAILABLE` (`MARKET_DATA_UNAVAILABLE`).

## Conséquences

### Positives
* Réduction drastique de la consommation des quotas API externes (0 appel externe une fois la séance synchronisée).
* Temps de réponse quasi instantané sur le Screener (24 actifs agrégés directement depuis PostgreSQL).
* Garantie d'équité et d'authenticité des prix d'exécution des ordres.

### Négatives / Contraintes
* Nécessité de gérer explicitement le calendrier des jours ouvrés (week-ends) lors du contrôle de fraîcheur des bougies.
