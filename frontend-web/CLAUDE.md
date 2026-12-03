# Contexte Projet — `frontend-web`

Se référer en priorité aux directives définies dans [`AGENTS.md`](AGENTS.md) et à la documentation du Design System dans [`../docs/figma/README.md`](../docs/figma/README.md).

## Points clés à retenir
* **Stack** : Next.js (App Router) + React Native Web + TypeScript + Zustand + `@stomp/stompjs`.
* **Thèmes** : Light & Dark pilotés par `tokens/*.json` -> `node build-tokens.mjs` -> `src/theme/generated/`.
* **Backend** : API REST sur `http://localhost:8080` (`/auth/**`, `/api/v1/market/**`, `/api/v1/orders`, `/api/v1/portfolio/**`, `/api/v1/alerts/**`) et broker STOMP sur `ws://localhost:8080/ws`.
