# ADR-0003 : Diffusion temps réel via STOMP sur WebSocket / SockJS

* **Statut** : Accepté
* **Date** : Novembre 2026
* **Décideurs** : Architecture Backend & Frontend NewTrading

## Contexte

L'interface de trading (`TradeScreen`) et le bandeau de marché nécessitent une mise à jour en direct des cotations sans interrogation HTTP répétée (*polling*), ainsi qu'une notification immédiate lorsqu'une alerte de prix configurée par l'utilisateur est franchie.

## Décision

1. **Protocole** : adopter **STOMP** au-dessus de **WebSocket** (avec repli **SockJS** sur l'endpoint `/ws`) via `spring-boot-starter-websocket` et un `SimpleBroker` en mémoire.
2. **Convention des destinations** :
   * `/topic/market/{symbol}` : diffusion publique (*pub/sub*) des cotations en direct par actif.
   * `/user/queue/alerts` : file privée routée par utilisateur pour la notification des alertes déclenchées.
3. **Authentification hybride sur `CONNECT`** : un intercepteur de canal (`ChannelInterceptor`) valide le jeton JWT passé dans l'en-tête STOMP `Authorization`. Les clients authentifiés accèdent aux flux publics et privés ; les clients sans jeton basculent en mode anonyme (`ROLE_ANONYMOUS`) avec accès limité aux topics publics.

## Conséquences

### Positives
* Découplage complet entre la diffusion des cotations (`PriceBroadcasterService`), l'évaluation des alertes (`AlertService`) et les clients abonnés.
* Compatibilité native avec les bibliothèques `@stomp/stompjs` côté Next.js et les clients STOMP standard.

### Négatives / Contraintes
* Le `SimpleBroker` embarqué stocke les abonnements en mémoire JVM ; en cas de déploiement multi-instances horizontal futur, il faudra le remplacer par un broker externe (RabbitMQ / ActiveMQ STOMP relay).
