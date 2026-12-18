# Architecture Frontend Web (`frontend-web`)

Ce document décrit l'architecture technique de l'application Web **NewTrading**, développée avec **Next.js (App Router)**, **React Native Web** et **TypeScript**.

---

## 1. Vue d'ensemble et stack

* **Routing & Rendu** : Next.js App Router (`frontend-web/app/`).
* **Primitives UI** : React Native Web (`View`, `Text`, `Pressable`, `ScrollView`, `StyleSheet`) pour partager l'architecture de composants avec `frontend-mobile`.
* **Thématisation** : `ThemeContext` consommant les tokens générés depuis Figma (`src/theme/generated/{primitives,light,dark}.ts`).
* **État global** : Zustand (`src/store/`) pour la session utilisateur (JWT, profil), le cache d'état UI et les préférences de thème.
* **Temps réel & Réseau** :
  * Client REST typé (`src/lib/api/`) avec injection automatique du header `Authorization: Bearer <token>`.
  * Client STOMP (`@stomp/stompjs`) encapsulé dans `src/hooks/useMarketStream.ts`.
* **Mocks de développement** : Mock Service Worker (`src/mocks/`) activable pour travailler sans backend actif.

---

## 2. Cartographie des routes (`app/`)

| Route | Écran principal | Accès | Fonctionnalités clés |
| :--- | :--- | :--- | :--- |
| `/` | `HomeScreen` | Public | Vue d'ensemble du marché, indices majeurs (`MarketIndexCard`), accès rapide aux actifs. |
| `/screener` | `ScreenerScreen` | Public | Univers des 24 actifs (`ACTIONS`, `INDICES`, `CRYPTO`), filtrage, recherche et `MarketHeatmapWidget`. |
| `/trade` | `TradeScreen` | Public (lecture) / Authentifié (ordres) | Graphique interactif (`InteractiveMarketChart`, `TradingChart`), outils de dessin (`ChartToolbar`, `ChartDrawingOverlay`), passage d'ordres (`OrderFormPanel`) et alertes (`AlertPanel`). |
| `/user` | `UserScreen` | Authentifié | Tableau de bord du portefeuille : valorisation, P&L latent, courbe d'équité (`PortfolioEquityChart`), allocation (`AssetAllocationCard`) et historique des positions (`PortfolioTable`). |
| `/login` & `/signup` | `AuthSelectionScreen` / `LoginModal` / `SignUpModal` | Public | Authentification et création de compte avec vérification de robustesse du mot de passe (`PasswordStrengthChecklist`). |
| `/playground` | `DesignSystemPlayground` | Public (dev) | Catalogue interactif de tous les composants atomiques en modes Light et Dark. |

---

## 3. Flux de données côté client

```mermaid
flowchart TB
    subgraph UI["Composants & Écrans (src/components)"]
        Screens["HomeScreen / ScreenerScreen / TradeScreen / UserScreen"]
        Theme["ThemeContext (Light / Dark Tokens)"]
    end

    subgraph StateAndHooks["État & Hooks"]
        Store["Zustand Store (Auth / Portfolio / Theme)"]
        StreamHook["useMarketStream (@stomp/stompjs)"]
        ApiClient["Clients REST (src/lib/api)"]
    end

    subgraph Backend["Backend Spring Boot"]
        REST["REST Endpoints (/auth, /api/v1/*)"]
        STOMP["STOMP Broker (/topic/market/*, /user/queue/alerts)"]
    end

    Theme --> Screens
    Screens --> Store
    Screens --> ApiClient
    Screens --> StreamHook
    ApiClient <-->|"HTTP JSON + JWT"| REST
    StreamHook <-->|"WebSocket STOMP"| STOMP
```

---

## 4. Gestion du temps réel STOMP (`useMarketStream`)

1. À l'ouverture d'un écran de marché ou de trading, le hook établit une connexion WebSocket vers `NEXT_PUBLIC_WS_URL` (`ws://localhost:8080/ws`).
2. Si l'utilisateur est connecté, le jeton JWT est transmis dans les `connectHeaders` (`Authorization: Bearer <token>`).
3. Le hook souscrit dynamiquement à `/topic/market/{SYMBOL}` pour mettre à jour le prix courant et les badges de variation sans rechargement de page, ainsi qu'à `/user/queue/alerts` lorsque l'utilisateur est authentifié.
4. À chaque changement de symbole ou démontage du composant, l'abonnement précédent est proprement résilié (`subscription.unsubscribe()`).

---

## 5. Conventions d'architecture frontend

* **Séparation présentation / accès réseau** : aucun appel `fetch` brut dans les composants UI ; passer systématiquement par les fonctions typées de `src/lib/api/`.
* **Tokens obligatoires** : toute règle visuelle s'appuie sur `useTheme()` afin de garantir une bascule instantanée et cohérente entre les modes Light et Dark.
* **Formatage financier homogène** : déléguer le formatage des devises, nombres décimaux et pourcentages aux composants dédiés (`FinancialValue`, `PercentageBadge`, `PortfolioPerformanceBadge`).

---

## 6. Fonctionnalités `/trade` : Mode Bar Replay et raccourcis clavier

* **Mode Bar Replay (`BarReplayOverlay`, `useTradingChartData`)** :
  * Permet de rejouer l'historique OHLCV bougie par bougie sur `/trade` sans affecter la gestion des ordres, positions et alertes.
  * **Contrôles** : Play/Pause, pas-à-pas (`Reculer d'une bougie` / `Avancer d'une bougie`), et 4 vitesses de lecture (`3s`, `2s`, `1s` par défaut, `0,5s` par bougie).
  * Les bougies futures sont affichées en transparence pastel tandis que l'index courant progresse jusqu'à la fin de l'historique.
* **Raccourcis clavier (`TradingChart`)** :
  * `Escape` : annule l'action de dessin en cours, ou revient à l'outil `crosshair` si un autre outil est actif.
  * `Delete` / `Backspace` (hors champ de saisie) : supprime le tracé sélectionné sur le graphique.
