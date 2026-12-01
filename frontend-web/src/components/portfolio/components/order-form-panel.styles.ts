// components/portfolio/components/order-form-panel.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { ApiProblemError } from '@/lib/api/httpClient';
import { TransactionResponse } from '@/lib/api/tradeApi';
import { ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Helpers de formatage / style pour OrderFormPanel
 * ========================================================================== */

export type OrderDirection = 'BUY' | 'SELL';

export interface ResolvedOrderFormPanelTheme {
  containerThemeStyle: ViewStyle;
  suffixTextThemeStyle: TextStyle;
  fieldInputThemeStyle: TextStyle;
  loadingIndicatorColor: string;
  mutedTextThemeStyle: TextStyle;
  errorTextThemeStyle: TextStyle;
  historyContentThemeStyle: ViewStyle;
  historyRowThemeStyle: ViewStyle;
  primaryTextThemeStyle: TextStyle;
  buyDirectionTextStyle: TextStyle;
  sellDirectionTextStyle: TextStyle;
}

export const DEFAULT_ORDER_SIZE = '1.00';
export const ORDER_HISTORY_PAGE_SIZE = 10;
export const PORTFOLIO_UPDATED_EVENT = 'portfolio:updated';

/** Formate le prix courant en USD (`185,20`) ou retourne `"---"` si `<= 0`. */
export function formatOrderLivePrice(currentPrice: number): string {
  if (!Number.isFinite(currentPrice) || currentPrice <= 0) {
    return '---';
  }
  return currentPrice.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Formate le solde disponible pour l'étiquette suffixe du champ quantité. */
export function formatOrderAvailableBalance(availableBalance: number): string {
  const safeBalance = Number.isFinite(availableBalance) ? availableBalance : 0;
  return safeBalance.toLocaleString('fr-FR', {
    maximumFractionDigits: 2,
  });
}

/** Parse une saisie numérique de quantité (`"1,5"` -> `1.5`), retourne `0` si invalide. */
export function parseOrderQuantity(rawSize: string): number {
  const parsed = parseFloat(rawSize.replace(',', '.').trim());
  if (Number.isNaN(parsed) || !Number.isFinite(parsed)) {
    return 0;
  }
  return parsed;
}

/** Formate la date d'exécution d'une transaction (`JJ/MM HH:MM`). */
export function formatTransactionDate(executedAt: string): string {
  const parsed = new Date(executedAt);
  if (Number.isNaN(parsed.getTime())) {
    return executedAt;
  }
  return parsed.toLocaleString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Formate la quantité exécutée d'une transaction (jusqu'à 4 décimales). */
export function formatTransactionQuantity(quantity: number): string {
  const safeQty = Number.isFinite(quantity) ? quantity : 0;
  return safeQty.toLocaleString('fr-FR', {
    maximumFractionDigits: 4,
  });
}

/** Formate le prix d'exécution d'une transaction (`185,20 $`). */
export function formatTransactionPrice(executionPrice: number): string {
  const safePrice = Number.isFinite(executionPrice) ? executionPrice : 0;
  return `${safePrice.toLocaleString('fr-FR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} $`;
}

/** Traduit une erreur d'exécution d'ordre en message utilisateur clair. */
export function resolveOrderExecutionErrorMessage(error: unknown): string {
  if (error instanceof ApiProblemError) {
    switch (error.code) {
      case 'INSUFFICIENT_FUNDS':
        return 'Solde insuffisant pour exécuter cet achat.';
      case 'INSUFFICIENT_POSITION':
        return 'Position détenue insuffisante pour vendre cet actif.';
      case 'MARKET_DATA_UNAVAILABLE':
        return 'Cours boursier réel indisponible. Veuillez réessayer plus tard.';
      default:
        return error.detail || 'Erreur lors de l’exécution.';
    }
  }
  return 'Une erreur réseau est survenue.';
}

/** Traduit une erreur de chargement d'historique en message utilisateur. */
export function resolveHistoryLoadErrorMessage(error: unknown): string {
  if (error instanceof ApiProblemError && error.detail) {
    return error.detail;
  }
  return 'Impossible de charger l’historique';
}

/** Résout le style de couleur de direction (`BUY` / `SELL`) pour l'historique. */
export function resolveTransactionDirectionStyle(
  orderDirection: TransactionResponse['orderDirection'],
  themed: ResolvedOrderFormPanelTheme
): TextStyle {
  return orderDirection === 'BUY'
    ? themed.buyDirectionTextStyle
    : themed.sellDirectionTextStyle;
}

/**
 * Résout les styles dynamiques de `OrderFormPanel` à partir des tokens
 * `colors` du thème actif.
 */
export function resolveOrderFormPanelTheme(
  colors: ThemeColors
): ResolvedOrderFormPanelTheme {
  const textPrimary = colors['colors_text_primary'];
  const textSecondary = colors['colors_text_secondary'];
  const dividerColor = colors['colors_divider_text'];
  const errorColor = colors['colors_badge_down-text'];

  return {
    containerThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderLeftColor: dividerColor,
    },
    suffixTextThemeStyle: {
      color: textSecondary,
    },
    fieldInputThemeStyle: {
      color: textPrimary,
    },
    loadingIndicatorColor: colors['colors_button_buy'],
    mutedTextThemeStyle: {
      color: textSecondary,
    },
    errorTextThemeStyle: {
      color: errorColor,
    },
    historyContentThemeStyle: {
      borderTopColor: dividerColor,
    },
    historyRowThemeStyle: {
      borderBottomColor: dividerColor,
    },
    primaryTextThemeStyle: {
      color: textPrimary,
    },
    buyDirectionTextStyle: {
      color: colors['colors_badge_up-text'],
    },
    sellDirectionTextStyle: {
      color: errorColor,
    },
  };
}

/* ============================================================================
 * Feuille de styles statique
 * ========================================================================== */

export const orderFormPanelStyles = StyleSheet.create({
  container: {
    width: 400,
    height: '100%',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 20,
    borderLeftWidth: 1,
  } as ViewStyle,
  buttonSegment: {
    flexDirection: 'row',
    width: '100%',
    marginBottom: 16,
  } as ViewStyle,
  segmentButton: {
    flex: 1,
    height: 48,
    minHeight: 48,
    borderWidth: 0,
  } as ViewStyle,
  fieldWrapper: {
    marginBottom: 8,
  } as ViewStyle,
  fieldInput: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  suffixText: {
    fontSize: 11,
    fontWeight: '500',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  feedbackRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginVertical: 4,
  } as ViewStyle,
  feedbackText: {
    fontSize: 11,
  } as TextStyle,
  errorText: {
    fontSize: 11,
    marginTop: 2,
    marginBottom: 6,
  } as TextStyle,
  historyList: {
    flex: 1,
    marginTop: 20,
  } as ViewStyle,
  historyContent: {
    borderTopWidth: 1,
    paddingTop: 16,
  } as ViewStyle,
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
  } as ViewStyle,
  historyMain: {
    flex: 1,
    gap: 3,
  } as ViewStyle,
  historyTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  } as ViewStyle,
  historyAsset: {
    fontSize: 13,
    fontWeight: '700',
  } as TextStyle,
  historyDirection: {
    fontSize: 10,
    fontWeight: '800',
  } as TextStyle,
  historyDate: {
    fontSize: 11,
  } as TextStyle,
  historyValues: {
    alignItems: 'flex-end',
    gap: 3,
  } as ViewStyle,
  historyValue: {
    fontSize: 13,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  historyPrice: {
    fontSize: 11,
    fontVariant: ['tabular-nums'],
  } as TextStyle,
  historyFeedback: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
  } as ViewStyle,
  historyFeedbackText: {
    fontSize: 11,
  } as TextStyle,
  historyErrorText: {
    paddingVertical: 12,
    fontSize: 11,
  } as TextStyle,
  emptyHistoryText: {
    paddingVertical: 12,
    fontSize: 11,
  } as TextStyle,
});
