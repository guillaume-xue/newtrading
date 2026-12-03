# Guide de Contribution — NewTrading

Merci de contribuer à **NewTrading**. Ce document définit les règles de développement, les conventions de nommage et les vérifications attendues avant toute proposition de modification.

---

## 1. Workflow Git et commits

* Créer une branche dédiée depuis `main` pour chaque fonctionnalité ou correctif :
  * `feat/<nom-fonctionnalite>` (ex. `feat/portfolio-equity-chart`)
  * `fix/<nom-correctif>` (ex. `fix/market-cache-weekend`)
  * `docs/<sujet>` (ex. `docs/api-openapi-update`)
  * `test/<module>` (ex. `test/trading-engine-coverage`)
* Rédiger des commits clairs et atomiques en suivant la convention **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`).

---

## 2. Standards Backend (`backend/`)

* **Architecture modulaire** : respecter le découpage par domaine (`auth`, `marketdata`, `portfolio`, `alerts`, `notifications`, `shared`).
* **Précision financière** : utiliser exclusivement `BigDecimal` (jamais `double` ou `float`) pour les soldes, prix, quantités et calculs de P&L, avec des colonnes SQL `NUMERIC(18, 8)`.
* **Règle d'authenticité des données (Paper Trading)** : l'exécution d'ordres (`TradingEngineService`) doit uniquement s'appuyer sur des cotations réelles certifiées (`getCertifiedQuoteForExecution`). Tout repli synthétique est strictement réservé à l'affichage UI en environnement de développement.
* **Migrations SQL** : toute modification du schéma PostgreSQL doit passer par une nouvelle migration Flyway séquentielle (`V<N>__<description>.sql`) dans `backend/src/main/resources/db/migration/` — ne jamais modifier une migration déjà appliquée.
* **Tests** : accompagner toute nouvelle logique métier de tests unitaires (`*Test.java`) ou d'intégration (`*IT.java`) et vérifier la couverture via `./mvnw test` (rapport JaCoCo).

---

## 3. Standards Frontend Web (`frontend-web/`)

* **Design Tokens** : ne jamais coder de couleurs hexadécimales ou d'espacements en dur dans les composants. Utiliser les tokens de thème issus de `src/theme`.
* **Synchronisation Figma** : en cas de mise à jour des fichiers `tokens/*.json`, régénérer les fichiers TypeScript avec :
  ```bash
  node build-tokens.mjs
  ```
* **Parité des thèmes** : vérifier tout nouveau composant en mode **Light** et **Dark** ainsi que dans le `DesignSystemPlayground`.

---

## 4. Liste de vérification avant Pull Request

- [ ] Le backend compile et tous les tests passent (`cd backend && ./mvnw test`).
- [ ] Aucun secret, clé API ou jeton JWT n'est présent dans le code suivi par Git.
- [ ] Le frontend compile sans erreur TypeScript ni avertissement bloquant (`cd frontend-web && npm run build`).
- [ ] La documentation (`docs/api/`, `docs/architecture/`, `README.md`) est mise à jour si un endpoint, un schéma ou un flux a évolué.
