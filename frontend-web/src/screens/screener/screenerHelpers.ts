import { ScreenerModel } from '@/lib/api/marketApi';
import {
  ScreenerItem,
  SortField,
  SortOrder,
} from '@/components/features/market/components/tables/ScreenerTable';

export type AssetCategory = 'TOUT' | 'ACTIONS' | 'CRYPTO' | 'INDICES';
export type MarketCategory = Exclude<AssetCategory, 'TOUT'>;

export const SCREENER_CATEGORIES: readonly AssetCategory[] = [
  'TOUT',
  'ACTIONS',
  'CRYPTO',
  'INDICES',
] as const;

export const CATEGORY_LABELS: Record<AssetCategory, string> = {
  TOUT: 'Tous les actifs',
  ACTIONS: 'Actions',
  CRYPTO: 'Cryptomonnaies',
  INDICES: 'Indices',
};

const VALID_MARKET_CATEGORIES = new Set<MarketCategory>(['ACTIONS', 'CRYPTO', 'INDICES']);

/**
 * Normalise la chaîne de catégorie renvoyée par l'API vers un type strict.
 * Fallback sécurisé sur 'ACTIONS' pour éviter tout crash d'affichage.
 */
export function normalizeMarketCategory(rawCategory: string | undefined): MarketCategory {
  const upper = (rawCategory ?? '').trim().toUpperCase() as MarketCategory;
  if (VALID_MARKET_CATEGORIES.has(upper)) {
    return upper;
  }
  if (upper.includes('CRYPTO')) return 'CRYPTO';
  if (upper.includes('INDICE') || upper.includes('INDEX')) return 'INDICES';
  return 'ACTIONS';
}

/**
 * Convertit un modèle brut de l'API Screener vers l'objet d'affichage de la table.
 * Note : en mode Screener marché (hors portefeuille), quantity = 0 et avgPrice = currentPrice.
 */
export function mapScreenerModelToItem(model: ScreenerModel): ScreenerItem {
  const safePrice = Number.isFinite(model.currentPrice) ? model.currentPrice : 0;
  const safeChange = Number.isFinite(model.change) ? model.change : 0;
  const safeChangePercent = Number.isFinite(model.changePercent) ? model.changePercent : 0;

  return {
    id: model.id,
    name: model.name?.trim() || model.symbol,
    symbol: model.symbol?.trim().toUpperCase() || '',
    category: normalizeMarketCategory(model.category),
    avgPrice: safePrice,
    currentPrice: safePrice,
    quantity: 0,
    unrealizedPnL: safeChange,
    pnlPercent: safeChangePercent,
  };
}

/**
 * Filtre les actifs par catégorie et recherche texte (symbole ou nom).
 */
export function filterScreenerItems(
  items: ScreenerItem[],
  category: AssetCategory,
  searchQuery: string
): ScreenerItem[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return items.filter((item) => {
    const matchesCategory = category === 'TOUT' || item.category === category;
    if (!matchesCategory) return false;

    if (!normalizedQuery) return true;
    return (
      item.name.toLowerCase().includes(normalizedQuery) ||
      item.symbol.toLowerCase().includes(normalizedQuery)
    );
  });
}

/**
 * Trie de manière immuable une liste d'actifs selon le champ et la direction choisis.
 */
export function sortScreenerItems(
  items: ScreenerItem[],
  sortField: SortField,
  sortOrder: SortOrder
): ScreenerItem[] {
  const directionMultiplier = sortOrder === 'asc' ? 1 : -1;

  return [...items].sort((a, b) => {
    if (sortField === 'name') {
      return a.name.localeCompare(b.name, 'fr-FR', { sensitivity: 'base' }) * directionMultiplier;
    }

    const valA = Number(a[sortField] ?? 0);
    const valB = Number(b[sortField] ?? 0);
    return (valA - valB) * directionMultiplier;
  });
}
