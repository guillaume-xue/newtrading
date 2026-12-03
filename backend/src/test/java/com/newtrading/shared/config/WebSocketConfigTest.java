package com.newtrading.shared.config;

import com.newtrading.shared.security.JwtTokenProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.messaging.Message;
import org.springframework.messaging.MessageChannel;
import org.springframework.messaging.simp.config.ChannelRegistration;
import org.springframework.messaging.simp.config.MessageBrokerRegistry;
import org.springframework.messaging.simp.stomp.StompCommand;
import org.springframework.messaging.simp.stomp.StompHeaderAccessor;
import org.springframework.messaging.support.ChannelInterceptor;
import org.springframework.messaging.support.MessageBuilder;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.socket.config.annotation.SockJsServiceRegistration;
import org.springframework.web.socket.config.annotation.StompEndpointRegistry;
import org.springframework.web.socket.config.annotation.StompWebSocketEndpointRegistration;

import java.util.List;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class WebSocketConfigTest {

    @Mock
    private JwtTokenProvider tokenProvider;

    @InjectMocks
    private WebSocketConfig webSocketConfig;

    private ChannelInterceptor jwtInterceptor;

    @BeforeEach
    void setUp() {
        ChannelRegistration registration = mock(ChannelRegistration.class);
        webSocketConfig.configureClientInboundChannel(registration);

        ArgumentCaptor<ChannelInterceptor> captor = ArgumentCaptor.forClass(ChannelInterceptor.class);
        verify(registration).interceptors(captor.capture());
        jwtInterceptor = captor.getValue();
    }

    @Test
    void configureMessageBroker_shouldEnableTopicAndQueueWithAppPrefix() {
        MessageBrokerRegistry registry = mock(MessageBrokerRegistry.class);

        webSocketConfig.configureMessageBroker(registry);

        verify(registry).enableSimpleBroker("/topic", "/queue");
        verify(registry).setApplicationDestinationPrefixes("/app");
    }

    @Test
    void registerStompEndpoints_shouldRegisterNativeAndSockJsEndpointsOnWs() {
        StompEndpointRegistry registry = mock(StompEndpointRegistry.class);
        StompWebSocketEndpointRegistration nativeReg = mock(StompWebSocketEndpointRegistration.class);
        StompWebSocketEndpointRegistration sockJsReg = mock(StompWebSocketEndpointRegistration.class);
        SockJsServiceRegistration sockJsServiceReg = mock(SockJsServiceRegistration.class);

        when(registry.addEndpoint("/ws")).thenReturn(nativeReg, sockJsReg);
        when(nativeReg.setAllowedOriginPatterns(anyString())).thenReturn(nativeReg);
        when(sockJsReg.setAllowedOriginPatterns(anyString())).thenReturn(sockJsReg);
        when(sockJsReg.withSockJS()).thenReturn(sockJsServiceReg);

        webSocketConfig.registerStompEndpoints(registry);

        verify(registry, times(2)).addEndpoint("/ws");
        verify(sockJsReg).withSockJS();
    }

    @Test
    void preSend_shouldAuthenticateUserWhenBearerTokenIsValid() {
        UUID userId = UUID.randomUUID();
        String email = "trader@newtrading.app";
        String token = "valid-ws-token";

        when(tokenProvider.validateToken(token)).thenReturn(true);
        when(tokenProvider.getUserIdFromToken(token)).thenReturn(userId);
        when(tokenProvider.getEmailFromToken(token)).thenReturn(email);

        StompHeaderAccessor accessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        accessor.addNativeHeader("Authorization", "Bearer " + token);
        accessor.setLeaveMutable(true);
        Message<byte[]> message = MessageBuilder.createMessage(new byte[0], accessor.getMessageHeaders());

        Message<?> result = jwtInterceptor.preSend(message, mock(MessageChannel.class));
        StompHeaderAccessor resolved = StompHeaderAccessor.wrap(result);

        assertThat(resolved.getUser()).isInstanceOf(UsernamePasswordAuthenticationToken.class);
        UsernamePasswordAuthenticationToken auth = (UsernamePasswordAuthenticationToken) resolved.getUser();
        assertThat(auth.getName()).isEqualTo(email);
        assertThat(auth.getAuthorities())
                .extracting("authority")
                .containsExactly("ROLE_USER");
    }

    @Test
    void preSend_shouldFallbackToAnonymousWhenTokenIsMissingOrInvalid() {
        StompHeaderAccessor noHeaderAccessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        noHeaderAccessor.setLeaveMutable(true);
        Message<?> noHeaderMsg = jwtInterceptor.preSend(
                MessageBuilder.createMessage(new byte[0], noHeaderAccessor.getMessageHeaders()),
                mock(MessageChannel.class)
        );
        assertThat(StompHeaderAccessor.wrap(noHeaderMsg).getUser())
                .isInstanceOf(AnonymousAuthenticationToken.class);

        when(tokenProvider.validateToken("bad-token")).thenReturn(false);
        StompHeaderAccessor badTokenAccessor = StompHeaderAccessor.create(StompCommand.CONNECT);
        badTokenAccessor.addNativeHeader("Authorization", "Bearer bad-token");
        badTokenAccessor.setLeaveMutable(true);
        Message<?> badTokenMsg = jwtInterceptor.preSend(
                MessageBuilder.createMessage(new byte[0], badTokenAccessor.getMessageHeaders()),
                mock(MessageChannel.class)
        );
        assertThat(StompHeaderAccessor.wrap(badTokenMsg).getUser())
                .isInstanceOf(AnonymousAuthenticationToken.class);
        AnonymousAuthenticationToken anonAuth =
                (AnonymousAuthenticationToken) StompHeaderAccessor.wrap(badTokenMsg).getUser();
        assertThat(anonAuth.getAuthorities())
                .extracting("authority")
                .containsExactlyElementsOf(List.of("ROLE_ANONYMOUS"));
    }
}
