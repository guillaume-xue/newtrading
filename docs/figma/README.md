# Design System & Intégration Figma — NewTrading

Ce document décrit la structuration des maquettes Figma, l'architecture des **Design Tokens** et le pipeline automatisé de synchronisation vers les applications **Web (`frontend-web`)** et **Mobile (`frontend-mobile`)**.

---

## 1. Organisation des tokens Figma

Les variables et styles définis dans Figma sont exportés au format JSON W3C Design Tokens dans les répertoires suivants :

* `frontend-web/tokens/` (et `frontend-mobile/tockens/`) :
  * **`primitives.json`** : palette brute (couleurs de base, échelle typographique, espacements, rayons de bordure, élévations).
  * **`light.json`** : tokens sémantiques pour le thème clair (arrière-plans, surfaces de cartes, bordures, textes primaires/secondaires, couleurs d'état positif/négatif).
  * **`dark.json`** : tokens sémantiques pour le thème sombre.

---

## 2. Pipeline de génération vers le code

Le script Node.js `build-tokens.mjs` transforme les fichiers JSON issus de Figma en modules TypeScript typés consommés par le `ThemeContext` :

```
tokens/primitives.json ──┐
tokens/light.json      ──┼──▶ node build-tokens.mjs ──▶ src/theme/generated/{primitives,light,dark}.ts
tokens/dark.json       ──┘
```

### Commandes de synchronisation

Depuis `frontend-web/` (ou `frontend-mobile/`) :

```bash
node build-tokens.mjs
```

Fichiers générés dans `frontend-web/src/theme/generated/` :
* `primitives.ts` : constantes brutes de design.
* `light.ts` : mapping sémantique du mode clair.
* `dark.ts` : mapping sémantique du mode sombre.

---

## 3. Correspondance entre composants Figma (UI Kit) et composants React

| Catégorie UI Kit Figma | Composants implémentés (`frontend-web/src/components/`) | Rôle |
| :--- | :--- | :--- |
| **Fondations & Primitives** | `ui/BrandLogo`, `ui/Button`, `ui/InputField`, `ui/NumericInput`, `ui/Checkbox`, `ui/Switch`, `ui/SelectTrigger`, `ui/SearchBar`, `ui/HDivider`, `ui/VDivider`, `ui/WidgetHeader` | Composants atomiques respectant strictement les tokens de thème. |
| **Indicateurs Financiers** | `ui/FinancialValue`, `ui/PercentageBadge`, `portfolio/components/PortfolioPerformanceBadge` | Formatage monétaire, variations haussières/baissières et badges de performance. |
| **Authentification** | `auth/AuthModalShell`, `auth/LoginModal`, `auth/SignUpModal`, `auth/PasswordStrengthChecklist` | Écrans et modales de connexion/inscription avec validation de robustesse du mot de passe. |
| **Marché & Graphiques** | `market/components/TopMarketTickerBar`, `MarketIndexCard`, `MarketHeatmapWidget`, `TradingChart`, `InteractiveMarketChart`, `ChartToolbar`, `ChartDrawingOverlay`, `AlertPanel`, `CreateAlertModal` | Bandeau de cotations, heatmap sectorielle, graphiques interactifs avec outils de dessin et gestion d'alertes. |
| **Portefeuille & Ordres** | `portfolio/components/OrderFormPanel`, `PortfolioEquityChart`, `AssetAllocationCard`, `tables/PortfolioTable` | Passage d'ordres BUY/SELL, courbe d'équité, répartition par classe d'actifs et positions ouvertes. |
| **Écrans Principaux** | `HomeScreen`, `ScreenerScreen`, `TradeScreen`, `UserScreen`, `AuthSelectionScreen`, `DesignSystemPlayground` | Pages assemblées et bac à sable de vérification visuelle du Design System. |

---

## 4. Bonnes pratiques de contribution UI

1. **Zéro valeur codée en dur** : toute couleur, taille de police ou espacement doit provenir de `src/theme` (tokens générés) et non de valeurs hexadécimales ou pixels arbitraires.
2. **Parité Light / Dark** : chaque nouveau composant ou écran doit être validé dans les deux thèmes via le sélecteur de thème de `AppHeader` et vérifié dans `/playground` (`DesignSystemPlayground`).
3. **Mise à jour des tokens** : toute modification dans Figma doit être réexportée dans `tokens/*.json`, suivie de l'exécution de `node build-tokens.mjs` avant commit.
