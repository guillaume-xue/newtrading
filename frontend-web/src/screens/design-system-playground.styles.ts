// src/screens/design-system-playground.styles.ts
import {
  StyleSheet,
  TextStyle,
  ViewStyle,
} from 'react-native';
import { primitives } from '@/theme/generated/primitives';

/* ============================================================================
 * Feuille de styles statique pour DesignSystemPlayground
 * ========================================================================== */

export const designSystemPlaygroundStyles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    backgroundColor: primitives.color_neutral_50,
    gap: 12,
    minHeight: '100%',
  } as ViewStyle,
  hero: {
    width: '100%',
    maxWidth: 1100,
    padding: 32,
    marginBottom: 28,
    borderRadius: 16,
    backgroundColor: primitives.color_neutral_950,
    boxShadow: `0px 10px 24px rgba(11, 15, 25, 0.12)`,
    elevation: 4,
  } as ViewStyle,
  eyebrow: {
    marginBottom: 12,
    color: primitives.color_blue_400,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  } as TextStyle,
  heroTitle: {
    color: primitives.color_neutral_0,
    fontSize: 32,
    fontWeight: '700',
    letterSpacing: -0.5,
  } as TextStyle,
  heroDescription: {
    maxWidth: 620,
    marginTop: 10,
    color: primitives.color_neutral_300,
    fontSize: 15,
    lineHeight: 22,
  } as TextStyle,
  heroMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 10,
    marginTop: 24,
  } as ViewStyle,
  heroMetaText: {
    color: primitives.color_neutral_400,
    fontSize: 12,
    fontWeight: '600',
  } as TextStyle,
  metaDot: {
    width: 4,
    height: 4,
    borderRadius: 9999,
    backgroundColor: primitives.color_blue_400,
  } as ViewStyle,
  title: {
    width: '100%',
    maxWidth: 1100,
    marginTop: 28,
    marginBottom: 0,
    color: primitives.color_neutral_950,
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.25,
  } as TextStyle,
  sectionDescription: {
    width: '100%',
    maxWidth: 1100,
    marginBottom: 8,
    color: primitives.color_neutral_500,
    fontSize: 14,
    lineHeight: 20,
  } as TextStyle,
  row: {
    width: '100%',
    maxWidth: 1100,
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 24,
    marginBottom: 4,
    gap: 16,
    alignItems: 'center',
    justifyContent: 'flex-start',
    borderWidth: 1,
    borderColor: primitives.color_neutral_200,
    borderRadius: 12,
    backgroundColor: primitives.color_neutral_0,
    boxShadow: `0px 2px 8px rgba(17, 24, 39, 0.04)`,
    elevation: 1,
  } as ViewStyle,
  selectRowTop: {
    zIndex: 20,
  } as ViewStyle,
  selectRowMid: {
    zIndex: 10,
  } as ViewStyle,
  flexButton: {
    flex: 1,
  } as ViewStyle,
  fullWidthCard: {
    width: '100%',
    maxWidth: 1100,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: primitives.color_neutral_200,
    borderRadius: 12,
    backgroundColor: primitives.color_neutral_0,
    boxShadow: `0px 2px 8px rgba(17, 24, 39, 0.04)`,
    elevation: 1,
  } as ViewStyle,
  chartCard: {
    width: '100%',
    maxWidth: 1100,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: primitives.color_neutral_200,
    borderRadius: 12,
    backgroundColor: primitives.color_neutral_950,
    boxShadow: '0px 2px 8px rgba(17, 24, 39, 0.04)',
  } as ViewStyle,
  chartHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: primitives.color_neutral_800,
  } as ViewStyle,
  chartSymbol: {
    color: primitives.color_neutral_0,
    fontSize: 16,
    fontWeight: '700',
  } as TextStyle,
  chartSubLabel: {
    marginTop: 4,
    color: primitives.color_neutral_400,
    fontSize: 12,
  } as TextStyle,
  chartViewport: {
    position: 'relative',
    width: '100%',
    height: 420,
  } as ViewStyle,
});
