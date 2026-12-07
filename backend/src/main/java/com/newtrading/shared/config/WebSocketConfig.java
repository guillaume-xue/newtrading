package com.newtrading.shared.config;

import com.newtrading.shared.security.JwtTokenProvider;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageHeaderAccessor;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.util.StringUtils;
import org.springframework.web.socket.config.annotation.EnableWebSocketMessageBroker;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.WebSocketMessageBrokerConfigurer;

import java.util.Collections;
import java.util.UUID;

/**
 * Configuration du courtier de messages WebSocket / STOMP pour la diffusion temps réel des cotations.
 * <p>
 * Active le broker simple sur {@code /topic} et {@code /queue}, expose l'endpoint {@code /ws}
 * (en WebSocket natif et avec SockJS) et intercepte les commandes {@code CONNECT} STOMP afin
 * d'associer un contexte authentifié via JWT ou un contexte anonyme pour la consultation publique.
 * </p>
 */
@Slf4j
@Configuration
@EnableWebSocketMessageBroker
@Order(Ordered.HIGHEST_PRECEDENCE + 99)
@RequiredArgsConstructor
public class WebSocketConfig implements WebSocketMessageBrokerConfigurer {

    private final JwtTokenProvider jwtTokenProvider;

    /**
     * Configure les destinations du broker de messages et le préfixe applicatif {@code /app}.
     *
     * @param registry registre de configuration du broker de messages
     */
    @Override
    public void configureMessageBroker(MessageBrokerRegistry registry) {
        registry.enableSimpleBroker("/topic", "/queue");
        registry.setApplicationDestinationPrefixes("/app");
    }

    /**
     * Enregistre l'endpoint STOMP {@code /ws} en mode WebSocket natif et avec repli SockJS.
     *
     * @param registry registre des endpoints STOMP
     */
    @Override
    public void registerStompEndpoints(StompEndpointRegistry registry) {
        // 1. WebSocket natif pur (utilisé par @stomp/stompjs)
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*");

        // 2. Endpoint SockJS de repli
        registry.addEndpoint("/ws")
                .setAllowedOriginPatterns("*")
                .withSockJS();
    }

    /**
     * Enregistre l'intercepteur {@link JwtChannelInterceptor} sur le canal entrant des messages clients.
     *
     * @param registration configuration du canal entrant client
     */
    @Override
    public void configureClientInboundChannel(ChannelRegistration registration) {
        registration.interceptors(new JwtChannelInterceptor(jwtTokenProvider));
    }

    /**
     * Intercepteur STOMP vérifiant l'en-tête {@code Authorization: Bearer <token>} lors d'une connexion
     * {@code CONNECT} et positionnant l'identité correspondante (authentifiée ou anonyme).
     */
    private static final class JwtChannelInterceptor implements ChannelInterceptor {

        private final JwtTokenProvider jwtTokenProvider;

        private JwtChannelInterceptor(JwtTokenProvider jwtTokenProvider) {
            this.jwtTokenProvider = jwtTokenProvider;
        }

        /**
         * Inspecte la trame STOMP entrante avant son envoi sur le canal et renseigne l'utilisateur
         * lors d'une commande {@code CONNECT}.
         *
         * @param message message STOMP entrant
         * @param channel canal de destination du message
         * @return le message inchangé avec l'accesseur d'en-têtes mis à jour si applicable
         */
        @Override
        public Message<?> preSend(Message<?> message, MessageChannel channel) {
            StompHeaderAccessor accessor = MessageHeaderAccessor.getAccessor(message, StompHeaderAccessor.class);

            if (accessor != null && StompCommand.CONNECT.equals(accessor.getCommand())) {
                String authHeader = accessor.getFirstNativeHeader("Authorization");

                if (StringUtils.hasText(authHeader) && authHeader.startsWith("Bearer ")) {
                    String token = authHeader.substring(7);

                    if (jwtTokenProvider.validateToken(token)) {
                        UUID userId = jwtTokenProvider.getUserIdFromToken(token);
                        String email = jwtTokenProvider.getEmailFromToken(token);

                        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
                                email,
                                null,
                                Collections.singletonList(new SimpleGrantedAuthority("ROLE_USER"))
                        );
                        accessor.setUser(auth);
                        log.info("Client WebSocket authentifié : userId={}, email={}", userId, email);
                    } else {
                        log.warn("Token JWT invalide lors du CONNECT STOMP — bascule en anonyme");
                        setAnonymousUser(accessor);
                    }
                } else {
                    // Connexion anonyme autorisée pour la consultation publique des cours
                    setAnonymousUser(accessor);
                }
            }
            return message;
        }

        /**
         * Associe un jeton d'authentification anonyme ({@code ROLE_ANONYMOUS}) à la session STOMP.
         *
         * @param accessor accesseur d'en-têtes STOMP de la connexion courante
         */
        private void setAnonymousUser(StompHeaderAccessor accessor) {
            AnonymousAuthenticationToken anonymous = new AnonymousAuthenticationToken(
                    "ws-key",
                    "anonymousUser",
                    Collections.singletonList(new SimpleGrantedAuthority("ROLE_ANONYMOUS"))
            );
            accessor.setUser(anonymous);
        }
    }
}
