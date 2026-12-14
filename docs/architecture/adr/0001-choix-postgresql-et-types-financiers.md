# ADR-0001 : Choix de PostgreSQL 16 et des types financiers `NUMERIC(18,8)`

* **Statut** : Accepté
* **Date** : Septembre 2026
* **Décideurs** : Architecture Backend NewTrading

## Contexte

La plateforme NewTrading simule l'achat et la vente d'actions, d'ETF et de crypto-actifs avec calcul de Prix de Revient Unitaire (PRU), de plus/moins-values latentes et de valorisation de portefeuille. Les montants doivent supporter aussi bien des ordres sur actions classiques (2 décimales) que des ordres fractionnaires sur crypto-actifs (jusqu'à 8 décimales), tout en garantissant l'intégrité transactionnelle lors d'ordres concurrents.

## Décision

1. **SGBD relationnel** : adopter **PostgreSQL 16** comme base de données principale (pilotée par **Flyway** pour les migrations SQL).
2. **Types en base** : utiliser exclusivement `NUMERIC(18, 8)` pour toutes les colonnes monétaires, prix et quantités d'actifs.
3. **Types applicatifs** : utiliser exclusivement `java.math.BigDecimal` avec des modes d'arrondi explicites (`RoundingMode.HALF_UP`) dans les entités JPA, services et DTOs.
4. **Concurrence** : exploiter le verrouillage pessimiste de ligne (`SELECT ... FOR UPDATE`) de PostgreSQL sur `virtual_portfolios` lors de l'exécution d'ordres.

## Conséquences

### Positives
* Élimination totale des erreurs d'arrondi liées aux nombres à virgule flottante (`float` / `double`).
* Cohérence ACID forte et verrouillage granulaire au niveau ligne sans contention globale.
* Support natif des contraintes d'unicité composites (`market_candles`) et des index descendants pour les séries temporelles.

### Négatives / Contraintes
* Verbosité légèrement supérieure dans le code métier Java (`BigDecimal.add`, `multiply`, `compareTo` au lieu des opérateurs primitifs).
* Nécessité d'aligner le dialecte H2 en mode test avec les types SQL standard utilisés dans les migrations Flyway.
