# Architecture Technique — NewTrading

Ce répertoire documente l'architecture logicielle, le modèle de données, la sécurité, la gestion du cache et les décisions d'architecture (ADR) de la plateforme **NewTrading**.

## Table des matières

| Document | Description |
| :--- | :--- |
| `system-overview.md` | Vue d'ensemble de l'architecture modulaire monolithique (Spring Boot 3.4 / Java 21, Next.js, PostgreSQL 16, WebSocket STOMP). |
| `database/mcd-mld.md` | Modèle Conceptuel et Logique de Données (MCD / MLD), contraintes d'intégrité et migrations Flyway (`V1` à `V3`). |
| `database/indexing-strategy.md` | Stratégie d'indexation PostgreSQL, verrouillage pessimiste (`SELECT ... FOR UPDATE`) et optimisation des requêtes financières. |
| `security/auth-flow.md` | Flux d'authentification stateless JWT, provisionnement automatique du portefeuille virtuel et sécurisation HTTP / STOMP. |
| `adr/0001-choix-postgresql-et-types-financiers.md` | ADR-001 : Choix de PostgreSQL 16 et du type `NUMERIC(18,8)` pour les montants financiers et quantités d'actifs. |
| `adr/0002-cache-read-through-et-resilience-api.md` | ADR-002 : Architecture de cache *read-through* (Caffeine + PostgreSQL), résilience Resilience4j et règle anti-triche. |
| `adr/0003-architecture-temps-reel-stomp-websocket.md` | ADR-003 : Diffusion temps réel des cotations et alertes via STOMP sur WebSocket / SockJS. |

## Principes directeurs

1. **Précision financière stricte** : utilisation systématique de `BigDecimal` côté Java et `NUMERIC(18,8)` en base de données, sans arithmétique flottante (`double`/`float`) sur les soldes ou ordres.
2. **Intégrité des exécutions (Anti-triche)** : aucun ordre de paper trading ne peut être exécuté sur une donnée simulée ou synthétique ; seules les cotations certifiées (base PostgreSQL à jour ou API financière en direct) sont acceptées.
3. **Résilience et maîtrise des quotas API** : stratégie *database-first* (`MarketDataCacheService`) couplée à un cache mémoire Caffeine et des disjoncteurs Resilience4j.
4. **Isolation transactionnelle** : verrouillage pessimiste au niveau ligne sur `virtual_portfolios` lors du passage d'ordres pour prévenir toute condition de concurrence (double dépense).
