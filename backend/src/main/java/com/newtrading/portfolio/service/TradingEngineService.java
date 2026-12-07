package com.newtrading.portfolio.service;

import com.newtrading.marketdata.dto.QuoteDto;
import com.newtrading.marketdata.service.MarketDataCacheService;
import com.newtrading.portfolio.dto.PlaceOrderRequest;
import com.newtrading.portfolio.model.SimulatedTransaction;
import com.newtrading.portfolio.model.VirtualPortfolio;
import com.newtrading.portfolio.repository.SimulatedTransactionRepository;
import com.newtrading.portfolio.repository.VirtualPortfolioRepository;
import com.newtrading.shared.exception.BusinessException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.UUID;

/**
 * Moteur transactionnel d'exécution des ordres simulés (*paper trading*).
 * <p>
 * Garantit l'atomicité des opérations et la prévention des conditions de course via un verrou
 * pessimiste sur le portefeuille, s'appuie sur un cours certifié non simulé et vérifie
 * la disponibilité des liquidités (achat) ou des positions détenues (vente).
 * </p>
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class TradingEngineService {

    private final VirtualPortfolioRepository portfolioRepository;
    private final SimulatedTransactionRepository transactionRepository;
    private final MarketDataCacheService marketDataCacheService;

    /**
     * Exécute de manière atomique un ordre d'achat ({@code BUY}) ou de vente ({@code SELL})
     * pour l'utilisateur spécifié.
     *
     * @param userId  identifiant unique de l'utilisateur passant l'ordre
     * @param request paramètres de l'ordre (actif, sens et quantité)
     * @return la transaction {@link SimulatedTransaction} persistée
     * @throws BusinessException avec {@link HttpStatus#NOT_FOUND} si le portefeuille est introuvable,
     *                           {@link HttpStatus#BAD_REQUEST} en cas de solde insuffisant,
     *                           position insuffisante ou direction invalide, ou
     *                           {@link HttpStatus#SERVICE_UNAVAILABLE} si aucun cours certifié n'est disponible
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public SimulatedTransaction executeOrder(UUID userId, PlaceOrderRequest request) {
        String assetCode = request.getAssetCode().toUpperCase().trim();
        String direction = request.getOrderDirection().toUpperCase().trim();
        BigDecimal quantity = request.getQuantity();

        // 1. Verrou pessimiste en base (SELECT ... FOR UPDATE) pour isoler le portefeuille
        VirtualPortfolio portfolio = portfolioRepository.findByUserIdWithLock(userId)
                .orElseThrow(() -> new BusinessException("Portefeuille introuvable pour cet utilisateur", HttpStatus.NOT_FOUND, "PORTFOLIO_NOT_FOUND"));

        // 2. Récupération STRICTE d'un cours réel certifié (pas de fallback / mock)
        QuoteDto certifiedQuote = marketDataCacheService.getCertifiedQuoteForExecution(assetCode);
        BigDecimal executionPrice = certifiedQuote.getPrice();

        // 3. Calcul du montant total de la transaction (précision 8 décimales)
        BigDecimal totalCost = executionPrice.multiply(quantity).setScale(8, RoundingMode.HALF_UP);

        // 4. Validation des règles métier selon le sens de l'ordre
        if ("BUY".equals(direction)) {
            if (portfolio.getCurrentBalance().compareTo(totalCost) < 0) {
                throw new BusinessException(
                        "Solde insuffisant pour exécuter cet achat (Requis : " + totalCost + ", Disponible : " + portfolio.getCurrentBalance() + ")",
                        HttpStatus.BAD_REQUEST,
                        "INSUFFICIENT_FUNDS"
                );
            }
            portfolio.setCurrentBalance(portfolio.getCurrentBalance().subtract(totalCost));

        } else if ("SELL".equals(direction)) {
            BigDecimal ownedQuantity = getAvailableQuantity(portfolio.getId(), assetCode);
            if (ownedQuantity.compareTo(quantity) < 0) {
                throw new BusinessException(
                        "Position insuffisante pour exécuter cette vente (Détenu : " + ownedQuantity + ", Demandé : " + quantity + ")",
                        HttpStatus.BAD_REQUEST,
                        "INSUFFICIENT_POSITION"
                );
            }
            portfolio.setCurrentBalance(portfolio.getCurrentBalance().add(totalCost));

        } else {
            throw new BusinessException("Direction d'ordre inconnue : " + direction, HttpStatus.BAD_REQUEST, "INVALID_DIRECTION");
        }

        // 5. Sauvegarde de l'état mis à jour
        portfolioRepository.save(portfolio);

        SimulatedTransaction transaction = SimulatedTransaction.builder()
                .portfolio(portfolio)
                .assetCode(assetCode)
                .orderDirection(direction)
                .quantity(quantity)
                .executionPrice(executionPrice)
                .build();

        SimulatedTransaction savedTx = transactionRepository.save(transaction);
        log.info("Ordre {} exécuté avec succès pour user {}: {} x {} @ {}", direction, userId, quantity, assetCode, executionPrice);

        return savedTx;
    }

    /**
     * Retourne la quantité nette disponible d'un actif sur un portefeuille donné.
     *
     * @param portfolioId identifiant du portefeuille virtuel
     * @param assetCode   symbole de l'actif
     * @return la quantité nette détenue, ou {@link BigDecimal#ZERO} si nulle ou absente
     */
    public BigDecimal getAvailableQuantity(UUID portfolioId, String assetCode) {
        BigDecimal netQuantity = transactionRepository.calculatePositionNetQuantity(portfolioId, assetCode);
        return netQuantity != null ? netQuantity : BigDecimal.ZERO;
    }
}
