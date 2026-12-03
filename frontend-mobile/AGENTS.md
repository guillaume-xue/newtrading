# Directives Techniques — `frontend-mobile`

> **Statut du module** : **En pause** — Le développement actif est concentré sur la livraison de la **V1 Web** (`frontend-web` + `backend`). Ne pas initier de nouvelles fonctionnalités ici sauf demande explicite.

---

## 1. Architecture et partage de code

* **Stack cible** : React Native / Expo avec TypeScript.
* **Alignement Design System** : `frontend-mobile` partage la même structure de tokens Figma (`tockens/primitives.json`, `tockens/light.json`, `tockens/dark.json`) et le même script de génération (`build-tokens.mjs`) que `frontend-web`.
* **Parité fonctionnelle** : les écrans mobiles (`HomeScreen`, `ScreenerScreen`, `TradeScreen`, `UserScreen`) doivent s'appuyer sur les mêmes contrats REST (`docs/api/openapi.yaml`) et STOMP (`docs/api/asyncapi.yaml`) que l'application web.

---

## 2. Règles de développement (lors de la reprise)

* Respecter strictement les tokens de thème générés (zéro couleur ou espacement codé en dur, parité Light / Dark).
* Garantir l'authenticité des données de marché et des exécutions d'ordres (aucune donnée simulée côté client).
