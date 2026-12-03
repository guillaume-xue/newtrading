# NewTrading — Frontend Web (`frontend-web`)

Application Web de la plateforme **NewTrading**, construite avec **Next.js**, **React Native Web**, **TypeScript** et un système de **Design Tokens** synchronisé depuis Figma.

---

## Stack technique

* **Framework & UI** : Next.js (App Router), React, React Native Web, TypeScript.
* **Design System & Thèmes** : Design Tokens exportés depuis Figma (`tokens/primitives.json`, `tokens/light.json`, `tokens/dark.json`) compilés via `build-tokens.mjs` vers `src/theme/generated/`.
* **Gestion d'état** : Zustand (`src/store/`).
* **Communication Backend** :
  * REST API (`src/lib/api/`) avec authentification JWT (`Bearer`).
  * Streaming temps réel WebSocket / STOMP (`@stomp/stompjs` via `src/hooks/useMarketStream.ts`).
* **Mocking & Développement isolé** : Mock Service Worker (`src/mocks/`).

---

## Structure du projet

```text
frontend-web/
├── app/                   # Routes Next.js (/, /trade, /screener, /user, /login, /signup, /playground)
├── tokens/                # Tokens JSON exportés depuis Figma (primitives, light, dark)
├── build-tokens.mjs       # Générateur des tokens TypeScript
└── src/
    ├── components/        # Composants UI atomiques et métiers (auth, market, portfolio, tables, ui)
    ├── context/           # Contextes React (ThemeContext)
    ├── hooks/             # Hooks personnalisés (useMarketStream, etc.)
    ├── lib/api/           # Clients HTTP typés vers le backend Spring Boot
    ├── mocks/             # Handlers MSW pour le développement sans backend
    ├── store/             # Stores Zustand (session, portefeuille, préférences)
    └── theme/generated/   # Fichiers TypeScript générés (ne pas éditer manuellement)
```

---

## Démarrage rapide

### 1. Installer les dépendances

```bash
npm install
```

### 2. Configurer l'environnement local

Créer un fichier `.env.local` à la racine de `frontend-web/` :

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_WS_URL=ws://localhost:8080/ws
```

### 3. Lancer le serveur de développement

```bash
npm run dev
```

* **Application Web** : `http://localhost:3000`
* **Bac à sable Design System** : `http://localhost:3000/playground`

---

## Scripts disponibles

| Commande | Description |
| :--- | :--- |
| `npm run dev` | Démarre le serveur de développement Next.js. |
| `npm run build` | Compile l'application pour la production. |
| `npm run start` | Démarre le serveur Next.js compilé. |
| `npm run lint` | Vérifie la qualité du code avec ESLint. |
| `node build-tokens.mjs` | Régénère `src/theme/generated/{primitives,light,dark}.ts` depuis `tokens/*.json`. |
