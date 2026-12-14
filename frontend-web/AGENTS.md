# Directives Techniques — `frontend-web`

Ce fichier définit les règles d'architecture, de style et de qualité à respecter lors de toute intervention dans `frontend-web/`.

---

## 1. Design System & Tokens (Règle stricte)

* **Aucune valeur codée en dur** : ne jamais écrire de couleurs hexadécimales (`#...`), de tailles de police ou d'espacements arbitraires dans les composants.
* Utiliser exclusivement les tokens exposés par `ThemeContext` / `src/theme` (générés depuis `tokens/primitives.json`, `tokens/light.json` et `tokens/dark.json`).
* Ne jamais modifier manuellement les fichiers dans `src/theme/generated/` : mettre à jour les JSON dans `tokens/` et exécuter `node build-tokens.mjs`.
* Tout composant ajouté ou modifié doit être vérifié dans les deux thèmes (**Light** et **Dark**) ainsi que sur la route `/playground` (`DesignSystemPlayground`).

---

## 2. Compatibilité React Native Web

* Privilégier les primitives compatibles **React Native Web** (`View`, `Text`, `Pressable`, `ScrollView`, `StyleSheet`) afin de préserver la portabilité des composants avec `frontend-mobile`.
* Éviter les dépendances DOM directes non protégées lors du rendu côté serveur (SSR Next.js).

---

## 3. Intégration API & Temps Réel

* **Aucune donnée financière fictive en production** : les écrans `TradeScreen`, `ScreenerScreen` et `UserScreen` doivent consommer les endpoints réels du backend Spring Boot (`src/lib/api/`).
* **Temps réel STOMP** : centraliser les abonnements WebSocket (`/topic/market/{symbol}`, `/user/queue/alerts`) dans `useMarketStream.ts` en veillant à nettoyer systématiquement les souscriptions au démontage des composants.
* **Précision d'affichage** : formater les montants monétaires et variations via `FinancialValue` et `PercentageBadge`.

---

## 4. Qualité & Validation

* Avant de finaliser une tâche, vérifier que `npm run lint` et `npm run build` s'exécutent sans erreur.
