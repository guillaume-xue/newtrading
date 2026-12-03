# Stratégie de Tests et Couverture de Code — NewTrading

Ce document formalise l'organisation des tests automatisés du backend (`com.newtrading:api`), les outils utilisés et le suivi de la couverture de code avec **JaCoCo**.

---

## 1. Pyramide et typologie des tests

| Niveau | Convention de nommage | Annotations / Outils | Périmètre testé |
| :--- | :--- | :--- | :--- |
| **Tests Unitaires** | `*Test.java` | `@ExtendWith(MockitoExtension.class)`, JUnit 5, AssertJ | Logique métier isolée (`TradingEngineService`, `PortfolioService`, `MarketDataCacheService`, `PriceBroadcasterService`, `AlertService`, `JwtTokenProvider`). |
| **Tests d'Intégration Web & Sécurité** | `*ControllerIT.java` | `@SpringBootTest`, `@AutoConfigureMockMvc`, `@WithMockUser` | Contrats HTTP REST, validation des DTOs (`@Valid`), codes de statut HTTP, règles d'autorisation Spring Security et `GlobalExceptionHandler`. |
| **Tests d'Intégration Clients Externes** | `*ClientTest.java` | **WireMock (`3.12.0`)**, Resilience4j | Parsing des réponses JSON Polygon/Finnhub/Alpha Vantage, gestion des timeouts, erreurs HTTP 429/5xx et ouverture des disjoncteurs. |
| **Tests de Persistance** | `*RepositoryTest.java` | `@DataJpaTest`, H2 / PostgreSQL | Requêtes JPQL/SQL natives, agrégations de positions nettes et contraintes d'unicité `market_candles`. |

---

## 2. Environnement d'exécution des tests

* **Base de données de test** : H2 en mémoire configurée en mode de compatibilité PostgreSQL (`MODE=PostgreSQL`), permettant d'exécuter l'ensemble de la suite sans dépendance externe lors d'un build CI.
* **Simulation HTTP** : **WireMock Standalone (`3.12.0`)** intercepte les appels sortants vers les fournisseurs de données financières pour tester déterministement les cas nominaux et dégradés.
* **Repli désactivé par défaut** : les tests vérifient explicitement les deux modes de `application.marketdata.fallback.enabled` (`false` en production / exécution d'ordres, `true` pour le repli UI de développement).

---

## 3. Mesure de la couverture avec JaCoCo

Le plugin `jacoco-maven-plugin` (`0.8.12`) est intégré au cycle de vie Maven (`test`) dans `backend/pom.xml`.

### Exécution et consultation du rapport

```bash
cd backend
./mvnw test
```

Le rapport détaillé (instructions, branches, lignes, méthodes et classes) est généré dans :
`backend/target/site/jacoco/index.html`

### Priorités de couverture V1

1. **Moteur de trading (`TradingEngineService`)** : 100 % des branches métier (achat valide, vente valide, solde insuffisant, position insuffisante, portefeuille introuvable, direction invalide, cours certifié indisponible).
2. **Calculs financiers (`PortfolioService`)** : calcul du PRU sur achats multiples, valorisation après ventes partielles, répartition par catégorie (`Actions`, `ETF`, `Crypto`, `Liquidités`) et reconstitution de la courbe d'équité.
3. **Cache et résilience marché (`MarketDataCacheService`)** : fraîcheur en base (incluant la gestion des week-ends), synchronisation API, repli sur historique existant et rejet strict `503` sans donnée réelle pour l'exécution d'ordres.
4. **Contrôleurs & Sécurité (`*ControllerIT`)** : vérification systématique des endpoints publics vs protégés (401/403 sans JWT) et des erreurs de validation (400).
