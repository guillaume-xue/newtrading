// src/components/market/components/top-market-ticker-bar.styles.ts
import {
  Platform,
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { MarketTickerItemProps } from '@/components/market/components/MarketTickerItem';
import { ScreenerModel } from '@/lib/api/marketApi';
import { PrimitivesTokens, ThemeColors } from '@/theme';

/* ============================================================================
 * Types & Constantes des indices canoniques
 * ========================================================================== */

export type MarketSessionZone = 'US_EQUITY' | 'EU_EQUITY' | 'JP_EQUITY';

export interface TickerData extends MarketTickerItemProps {
  id: string;
  symbol: string;
  sessionZone: MarketSessionZone;
}

export interface CanonicalIndexDefinition {
  symbol: string;
  defaultName: string;
  sessionZone: MarketSessionZone;
}

export interface FranceClockParts {
  weekday: number;
  minutes: number;
  offsetLabel: string;
}

export interface ResolvedTopMarketTickerBarThemeStyle {
  containerThemeStyle: ViewStyle;
  statusSectionThemeStyle: ViewStyle;
  statusTextThemeStyle: TextStyle;
  timezoneBadgeThemeStyle: ViewStyle;
  timezoneTextThemeStyle: TextStyle;
  dividerThemeStyle: ViewStyle;
  tickerGroupSpacingStyle: ViewStyle;
  dotColor: string;
}

export const CANONICAL_INDICES: readonly CanonicalIndexDefinition[] = [
  { symbol: 'SPY', defaultName: 'S&P 500 ETF', sessionZone: 'US_EQUITY' },
  { symbol: 'QQQ', defaultName: 'NASDAQ 100 ETF', sessionZone: 'US_EQUITY' },
  { symbol: 'DIA', defaultName: 'DOW JONES ETF', sessionZone: 'US_EQUITY' },
  { symbol: 'IWM', defaultName: 'RUSSELL 2000 ETF', sessionZone: 'US_EQUITY' },
  { symbol: 'EEM', defaultName: 'MSCI EMERGING ETF', sessionZone: 'US_EQUITY' },
  { symbol: 'VGK', defaultName: 'FTSE EUROPE ETF', sessionZone: 'EU_EQUITY' },
  { symbol: 'EWJ', defaultName: 'MSCI JAPAN ETF', sessionZone: 'JP_EQUITY' },
  { symbol: 'VIXY', defaultName: 'VIX SHORT-TERM', sessionZone: 'US_EQUITY' },
  { symbol: 'GLD', defaultName: 'GOLD SHARES ETF', sessionZone: 'US_EQUITY' },
  { symbol: 'TLT', defaultName: 'TREASURY 20+ YR', sessionZone: 'US_EQUITY' },
] as const;

const CANONICAL_INDEX_MAP = new Map<string, CanonicalIndexDefinition>(
  CANONICAL_INDICES.map((item) => [item.symbol.toUpperCase(), item])
);

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

/* ============================================================================
 * Helpers métier (horaires marchés, fuseau horaire & mapping)
 * ========================================================================== */

/** Crée la liste initiale des 10 indices canoniques avec valeurs par défaut. */
export function createInitialCanonicalTickers(): TickerData[] {
  return CANONICAL_INDICES.map((def) => ({
    id: def.symbol,
    symbol: def.symbol,
    name: def.defaultName,
    price: 0,
    changePercent: 0,
    priceDecimals: 2,
    sessionZone: def.sessionZone,
  }));
}

function normalizeSymbol(value?: string): string {
  return String(value ?? '')
    .trim()
    .toUpperCase();
}

/** Normalise la prop `timezone` en zone IANA ou libellé fixe (`UTC+X`). */
export function normalizeTimezoneProp(timezone?: string): {
  ianaZone: string;
  staticLabel?: string;
} {
  if (!timezone) {
    return { ianaZone: 'Europe/Paris' };
  }
  const trimmed = timezone.trim();
  if (/^(UTC|GMT)[+-]\d{1,2}(:\d{2})?$/i.test(trimmed)) {
    return {
      ianaZone: 'Europe/Paris',
      staticLabel: trimmed.toUpperCase().replace('GMT', 'UTC'),
    };
  }
  return { ianaZone: trimmed };
}

/** Extrait le jour de la semaine, les minutes depuis minuit et l'offset en `Europe/Paris`. */
export function getFranceClockParts(date: Date = new Date()): FranceClockParts {
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Paris',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZoneName: 'shortOffset',
  });

  const parts = formatter.formatToParts(date);
  const weekdayStr = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0);
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? 0);
  const rawOffset =
    parts.find((p) => p.type === 'timeZoneName')?.value ?? 'GMT+1';

  return {
    weekday: WEEKDAY_MAP[weekdayStr] ?? 1,
    minutes: hour * 60 + minute,
    offsetLabel: rawOffset.replace('GMT', 'UTC'),
  };
}

/** Détermine si une zone de marché (`EU_EQUITY`, `US_EQUITY`, `JP_EQUITY`) est ouverte à l'heure de France. */
export function isIndexOpenInFrance(
  zone: MarketSessionZone,
  date: Date = new Date()
): boolean {
  const { weekday, minutes, offsetLabel } = getFranceClockParts(date);
  const isWeekday = weekday >= 1 && weekday <= 5;
  if (!isWeekday) return false;

  switch (zone) {
    case 'EU_EQUITY':
      return minutes >= 9 * 60 && minutes < 17 * 60 + 30;
    case 'US_EQUITY':
      return minutes >= 15 * 60 + 30 && minutes < 22 * 60;
    case 'JP_EQUITY': {
      const isSummer = offsetLabel === 'UTC+2';
      const start = isSummer ? 2 * 60 : 1 * 60;
      const end = isSummer ? 8 * 60 : 7 * 60;
      return minutes >= start && minutes < end;
    }
  }
}

/** Formate l'étiquette de fuseau horaire (ex. `UTC+1` ou `UTC+2`) pour l'instant donné. */
export function resolveTimezoneDisplay(
  timezone: string | undefined,
  nowTick: Date
): string {
  const { ianaZone, staticLabel } = normalizeTimezoneProp(timezone);
  if (staticLabel) {
    return staticLabel;
  }
  try {
    const formatter = new Intl.DateTimeFormat('fr-FR', {
      timeZone: ianaZone,
      timeZoneName: 'shortOffset',
    });
    const offsetPart = formatter
      .formatToParts(nowTick)
      .find((p) => p.type === 'timeZoneName')?.value;
    return offsetPart
      ? offsetPart.replace('GMT', 'UTC')
      : getFranceClockParts(nowTick).offsetLabel;
  } catch {
    return getFranceClockParts(nowTick).offsetLabel;
  }
}

/** Mappe les lignes du screener vers la liste ordonnée des 10 indices canoniques. */
export function mapScreenerToCanonicalTickers(
  items: ScreenerModel[]
): TickerData[] {
  const bySymbol = new Map<string, ScreenerModel>();
  for (const item of items) {
    const key = normalizeSymbol(item.symbol);
    if (CANONICAL_INDEX_MAP.has(key) && !bySymbol.has(key)) {
      bySymbol.set(key, item);
    }
  }

  return CANONICAL_INDICES.map((def) => {
    const live = bySymbol.get(def.symbol);
    return {
      id: live?.id ?? def.symbol,
      symbol: def.symbol,
      name: live?.name?.trim() ? live.name : def.defaultName,
      price: live?.currentPrice ?? 0,
      changePercent: live?.changePercent ?? 0,
      priceDecimals: 2,
      sessionZone: def.sessionZone,
    };
  });
}

/* ============================================================================
 * Résolution des styles du thème & Feuille statique
 * ========================================================================== */

/** Résout les styles dynamiques de la barre de tickers selon le thème et l'état de marché. */
export function resolveTopMarketTickerBarThemeStyle(
  colors: ThemeColors,
  primitives: PrimitivesTokens,
  isMarketOpen: boolean
): ResolvedTopMarketTickerBarThemeStyle {
  const gapSize =
    primitives['spacing & layout_padding & margin_space-6'] ?? 24;

  return {
    dotColor: isMarketOpen
      ? colors['colors_button_buy']
      : colors['colors_button_sell'],
    containerThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      borderBottomColor: colors['colors_divider_text'],
    },
    statusSectionThemeStyle: {
      backgroundColor: colors['colors_bg_secondary'],
      paddingHorizontal:
        primitives['spacing & layout_padding & margin_space-4'] ?? 16,
      gap: primitives['spacing & layout_padding & margin_space-2'] ?? 8,
    },
    statusTextThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: primitives['typography_font size_font-size-12'] ?? 12,
      lineHeight: primitives['typography_line height_line-height-16'] ?? 16,
    },
    timezoneBadgeThemeStyle: {
      backgroundColor: colors['colors_bg_primary'],
      borderRadius:
        primitives['spacing & layout_border radius_radius-sm'] ?? 4,
    },
    timezoneTextThemeStyle: {
      color: colors['colors_text_primary'],
      fontSize: primitives['typography_font size_font-size-10'] ?? 10,
    },
    dividerThemeStyle: {
      backgroundColor: colors['colors_divider_text'],
      marginLeft:
        primitives['spacing & layout_padding & margin_space-1'] ?? 4,
    },
    tickerGroupSpacingStyle: {
      gap: gapSize,
      paddingRight: gapSize,
    },
  };
}

const webMarqueeViewportStyle: ViewStyle =
  Platform.OS === 'web'
    ? ({ cursor: 'default', userSelect: 'none' } as unknown as ViewStyle)
    : {};

export const topMarketTickerBarStyles = StyleSheet.create({
  container: {
    height: 40,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  } as ViewStyle,
  statusSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    zIndex: 2,
    elevation: 2,
  } as ViewStyle,
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  } as ViewStyle,
  statusText: {
    fontWeight: '600',
  } as TextStyle,
  timezoneBadge: {
    paddingVertical: 2,
    paddingHorizontal: 6,
    justifyContent: 'center',
    alignItems: 'center',
  } as ViewStyle,
  timezoneText: {
    fontWeight: '700',
  } as TextStyle,
  divider: {
    width: 1,
    height: 16,
  } as ViewStyle,
  marqueeViewport: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    overflow: 'hidden',
    ...webMarqueeViewportStyle,
  } as ViewStyle,
  tickerTrack: {
    flexDirection: 'row',
    alignItems: 'center',
  } as ViewStyle,
  tickerGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
  } as ViewStyle,
});
