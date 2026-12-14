package com.newtrading.portfolio.controller;

import com.newtrading.auth.model.User;
import com.newtrading.portfolio.dto.EquityPointResponse;
import com.newtrading.portfolio.dto.PlaceOrderRequest;
import com.newtrading.portfolio.dto.PnLResponse;
import com.newtrading.portfolio.dto.TransactionResponse;
import com.newtrading.portfolio.model.SimulatedTransaction;
import com.newtrading.portfolio.service.PortfolioService;
import com.newtrading.portfolio.service.TradingEngineService;
import com.newtrading.shared.exception.BusinessException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

/**
 * Contrôleur REST exposant les opérations de passage d'ordres simulés (*paper trading*)
 * et de consultation du portefeuille virtuel de l'utilisateur authentifié.
 */
@RestController
@RequestMapping("/api/v1/trades")
@RequiredArgsConstructor
public class OrderController {

    private final TradingEngineService tradingEngineService;
    private final PortfolioService portfolioService;

    /**
     * Exécute un ordre simulé (achat ou vente) pour l'utilisateur authentifié.
     *
     * @param currentUser utilisateur authentifié extrait du contexte de sécurité
     * @param request     paramètres validés de l'ordre à exécuter (actif, sens, quantité)
     * @return une réponse HTTP {@code 201 Created} contenant la transaction enregistrée
     */
    @PostMapping
    public ResponseEntity<TransactionResponse> placeOrder(
            @AuthenticationPrincipal User currentUser,
            @Valid @RequestBody PlaceOrderRequest request
    ) {
        UUID userId = extractUserId(currentUser);
        SimulatedTransaction transaction = tradingEngineService.executeOrder(userId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(TransactionResponse.fromEntity(transaction));
    }

    /**
     * Récupère l'historique paginé des transactions simulées du portefeuille utilisateur,
     * trié par date d'exécution décroissante par défaut.
     *
     * @param currentUser utilisateur authentifié
     * @param pageable    paramètres de pagination et de tri (20 éléments par page par défaut)
     * @return une réponse HTTP {@code 200 OK} contenant la page de {@link TransactionResponse}
     */
    @GetMapping("/history")
    public ResponseEntity<Page<TransactionResponse>> getOrderHistory(
            @AuthenticationPrincipal User currentUser,
            @PageableDefault(size = 20, sort = "executedAt", direction = Sort.Direction.DESC) Pageable pageable
    ) {
        UUID userId = extractUserId(currentUser);
        Page<SimulatedTransaction> page = portfolioService.getTransactionHistory(userId, pageable);
        return ResponseEntity.ok(page.map(TransactionResponse::fromEntity));
    }

    /**
     * Calcule et retourne l'état courant du portefeuille virtuel, les positions ouvertes,
     * la répartition par catégorie et les indicateurs de PnL latent.
     *
     * @param currentUser utilisateur authentifié
     * @return une réponse HTTP {@code 200 OK} contenant le bilan {@link PnLResponse}
     */
    @GetMapping("/pnl")
    public ResponseEntity<PnLResponse> getPortfolioPnL(
            @AuthenticationPrincipal User currentUser
    ) {
        UUID userId = extractUserId(currentUser);
        return ResponseEntity.ok(portfolioService.calculatePnL(userId));
    }

    /**
     * Récupère la chronologie d'évolution de la valeur du portefeuille de l'utilisateur.
     *
     * @param currentUser utilisateur authentifié
     * @return une réponse HTTP {@code 200 OK} contenant la liste des points {@link EquityPointResponse}
     */
    @GetMapping("/equity-history")
    public ResponseEntity<List<EquityPointResponse>> getPortfolioEquityHistory(
            @AuthenticationPrincipal User currentUser
    ) {
        UUID userId = extractUserId(currentUser);
        return ResponseEntity.ok(portfolioService.getPortfolioEquityHistory(userId));
    }

    /**
     * Extrait et valide l'identifiant {@link UUID} de l'utilisateur authentifié.
     *
     * @param currentUser principal utilisateur injecté par Spring Security
     * @return l'identifiant unique de l'utilisateur
     * @throws BusinessException avec le statut {@link HttpStatus#UNAUTHORIZED} ({@code UNAUTHORIZED})
     *                           si l'utilisateur ou son identifiant est absent
     */
    private UUID extractUserId(User currentUser) {
        if (currentUser == null || currentUser.getId() == null) {
            throw new BusinessException("Session utilisateur invalide ou expirée", HttpStatus.UNAUTHORIZED, "UNAUTHORIZED");
        }
        return currentUser.getId();
    }
}
