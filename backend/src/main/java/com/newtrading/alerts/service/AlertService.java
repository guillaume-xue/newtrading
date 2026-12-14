package com.newtrading.alerts.service;

import com.newtrading.alerts.dto.AlertDto;
import com.newtrading.alerts.dto.CreateAlertRequest;
import com.newtrading.alerts.model.Alert;
import com.newtrading.alerts.repository.AlertRepository;
import com.newtrading.auth.model.User;
import com.newtrading.auth.repository.UserRepository;
import com.newtrading.marketdata.dto.QuoteDto;
import com.newtrading.notifications.email.SendGridEmailService;
import com.newtrading.notifications.push.FcmPushService;
import com.newtrading.shared.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

/**
 * Service métier gérant le cycle de vie des alertes de prix et leur évaluation face aux cotations de marché.
 * <p>
 * Assure la création et la suppression sécurisée des alertes par utilisateur, ainsi que
 * la détection des franchissements de seuils et l'envoi des notifications (e-mail et/ou push).
 * </p>
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AlertService {

    private final AlertRepository alertRepository;
    private final UserRepository userRepository;
    private final SendGridEmailService emailService;
    private final FcmPushService pushService;

    /**
     * Crée et persiste une nouvelle alerte active pour l'utilisateur spécifié.
     * <p>
     * Normalise le symbole de l'actif, la condition et le canal en majuscules, puis initialise
     * {@code isTriggered} à {@code false}.
     * </p>
     *
     * @param userId  identifiant de l'utilisateur propriétaire de l'alerte
     * @param request paramètres de configuration de l'alerte
     * @return le {@link AlertDto} correspondant à l'alerte enregistrée
     * @throws BusinessException avec le statut {@link HttpStatus#NOT_FOUND} si l'utilisateur n'existe pas
     */
    @Transactional
    public AlertDto createAlert(UUID userId, CreateAlertRequest request) {
        User user = userRepository.findById(userId)
        .orElseThrow(() -> new BusinessException("Utilisateur non trouvé", HttpStatus.NOT_FOUND));


        Alert alert = Alert.builder()
                .user(user)
                .assetCode(request.getAssetCode().toUpperCase())
                .targetPrice(request.getTargetPrice())
                .triggerCondition(request.getTriggerCondition().toUpperCase())
                .notificationChannel(request.getNotificationChannel().toUpperCase())
                .isTriggered(false)
                .build();

        return AlertDto.fromEntity(alertRepository.save(alert));
    }

    /**
     * Liste toutes les alertes créées par un utilisateur donné.
     *
     * @param userId identifiant de l'utilisateur
     * @return la liste des alertes de l'utilisateur converties en {@link AlertDto}
     */
    @Transactional(readOnly = true)
    public List<AlertDto> getUserAlerts(UUID userId) {
        return alertRepository.findByUserId(userId).stream()
                .map(AlertDto::fromEntity)
                .toList();
    }

    /**
     * Supprime une alerte après vérification de son existence et de sa propriété par l'utilisateur.
     *
     * @param userId  identifiant de l'utilisateur demandant la suppression
     * @param alertId identifiant de l'alerte à supprimer
     * @throws BusinessException avec {@link HttpStatus#NOT_FOUND} si l'alerte est introuvable
     * @throws BusinessException avec {@link HttpStatus#FORBIDDEN} si l'alerte n'appartient pas à l'utilisateur
     */
    @Transactional
    public void deleteAlert(UUID userId, UUID alertId) {
        Alert alert = alertRepository.findById(alertId)
        .orElseThrow(() -> new BusinessException("Alerte introuvable", HttpStatus.NOT_FOUND));


        if (!alert.getUser().getId().equals(userId)) {
            throw new BusinessException("Action non autorisée sur cette alerte", HttpStatus.FORBIDDEN);
        }

        alertRepository.delete(alert);
    }

    /**
     * Évalue les alertes actives associées à l'actif d'une cotation entrante et déclenche
     * les notifications si le prix cible est atteint ou franchi.
     * <p>
     * Chaque alerte déclenchée est marquée comme {@code isTriggered = true} afin d'éviter
     * l'envoi répété de notifications sur les ticks suivants.
     * </p>
     *
     * @param quote cotation de marché courante contenant le symbole et le prix
     */
    @Transactional
    public void evaluateQuote(QuoteDto quote) {
        if (quote == null || quote.getSymbol() == null || quote.getPrice() == null) {
            return;
        }

        List<Alert> pendingAlerts = alertRepository.findByAssetCodeAndIsTriggeredFalse(quote.getSymbol().toUpperCase());
        if (pendingAlerts.isEmpty()) {
            return;
        }

        BigDecimal currentPrice = quote.getPrice();

        for (Alert alert : pendingAlerts) {
            boolean shouldTrigger = false;

            if ("ABOVE".equalsIgnoreCase(alert.getTriggerCondition()) && currentPrice.compareTo(alert.getTargetPrice()) >= 0) {
                shouldTrigger = true;
            } else if ("BELOW".equalsIgnoreCase(alert.getTriggerCondition()) && currentPrice.compareTo(alert.getTargetPrice()) <= 0) {
                shouldTrigger = true;
            }

            if (shouldTrigger) {
                alert.setIsTriggered(true);
                alertRepository.save(alert);
                dispatchNotification(alert, currentPrice);
            }
        }
    }

    /**
     * Route la notification d'alerte vers le ou les canaux configurés ({@code EMAIL}, {@code PUSH} ou {@code BOTH}).
     *
     * @param alert        alerte déclenchée
     * @param currentPrice prix courant ayant provoqué le déclenchement
     */
    private void dispatchNotification(Alert alert, BigDecimal currentPrice) {
        String channel = alert.getNotificationChannel();
        User user = alert.getUser();

        if ("EMAIL".equalsIgnoreCase(channel) || "BOTH".equalsIgnoreCase(channel)) {
            emailService.sendPriceAlertEmail(
                    user.getEmail(),
                    alert.getAssetCode(),
                    alert.getTargetPrice(),
                    currentPrice,
                    alert.getTriggerCondition()
            );
        }

        if ("PUSH".equalsIgnoreCase(channel) || "BOTH".equalsIgnoreCase(channel)) {
            pushService.sendPriceAlertPush(
                    user.getId(),
                    alert.getAssetCode(),
                    alert.getTargetPrice(),
                    currentPrice
            );
        }
    }
}
