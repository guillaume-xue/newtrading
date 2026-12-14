// components/ui/Button.tsx
'use client';

import React, { useMemo, useCallback } from 'react';
import {
  Pressable,
  Text,
  View,
  ActivityIndicator,
  ViewStyle,
  TextStyle,
  StyleProp,
} from 'react-native';
import Image from 'next/image';

import GoogleIconSource from '@/assets/icons/google.svg';
import AppleIconSource from '@/assets/icons/apple.svg';
import EmailIconSource from '@/assets/icons/e-mail.svg';

import { useAppTheme } from '@/theme/ThemeContext';
import {
  ButtonShape,
  ButtonSize,
  ButtonVariant,
  ResolvedButtonVariantStyle,
  RoundedSide,
  buttonStyles as styles,
  resolveButtonRadiusStyle,
  resolveButtonVariantStyle,
  resolveIconFilter,
} from './button.styles';

export type {
  ButtonVariant,
  ButtonShape,
  ButtonSize,
  RoundedSide,
} from './button.styles';

/* ============================================================================
 * Constantes & Types publics
 * ========================================================================== */

/** Icônes prédéfinies disponibles via `leftIcon` ou `rightIcon`. */
export const BUTTON_ICONS = {
  google: GoogleIconSource,
  apple: AppleIconSource,
  email: EmailIconSource,
} as const;

export type ButtonIconPreset = keyof typeof BUTTON_ICONS;
export type ButtonIconProp = ButtonIconPreset | React.ReactNode;

export interface ButtonProps {
  /** Texte principal du bouton. */
  label?: string;
  /** Texte secondaire affiché sous le label (ex. prix ou valeur numérique). */
  subtitle?: string;
  /** Callback déclenché lors d'un clic ou appui actif. */
  onPress?: () => void;
  /** Variante visuelle liée aux tokens du thème. */
  variant?: ButtonVariant;
  /** Forme globale des coins (`rounded` ou `pill`). */
  shape?: ButtonShape;
  /** Taille prédéfinie (`sm`, `md`, `lg`). */
  size?: ButtonSize;
  /** Force ou désactive l'affichage d'une bordure. */
  bordered?: boolean;
  /** Icône affichée à gauche du texte. */
  leftIcon?: ButtonIconProp;
  /** Icône affichée à droite du texte. */
  rightIcon?: ButtonIconProp;
  /** Affiche un bouton compact de fermeture (croix). */
  closeButton?: boolean;
  /** Affiche un bouton de retour (`← Retour` par défaut). */
  backButton?: boolean;
  /** Désactive l'interaction et applique l'état désactivé du thème. */
  disabled?: boolean;
  /** Affiche un indicateur de chargement et bloque l'interaction. */
  loading?: boolean;
  /** Styles additionnels sur le conteneur pressable. */
  style?: StyleProp<ViewStyle>;
  /** Styles additionnels sur le texte principal. */
  labelStyle?: StyleProp<TextStyle>;
  /** Permet de n'arrondir qu'un côté (utile pour les groupes de boutons). */
  roundedSide?: RoundedSide;
  /** Label d'accessibilité explicite. */
  accessibilityLabel?: string;
  /** Extension de la zone cliquable/tactile. */
  hitSlop?: number | { top?: number; bottom?: number; left?: number; right?: number };
}

/** Icônes conservant leurs couleurs d'origine (ex. logo Google multicolore). */
const COLORED_BUTTON_ICONS = new Set<ButtonIconPreset>(['google']);

function isButtonIconPreset(icon: unknown): icon is ButtonIconPreset {
  return (
    typeof icon === 'string' &&
    Object.prototype.hasOwnProperty.call(BUTTON_ICONS, icon)
  );
}

/* ============================================================================
 * Sous-composants internes
 * ========================================================================== */

interface ButtonIconProps {
  icon?: ButtonIconProp;
  sideStyle?: StyleProp<ViewStyle>;
  iconFilter: string;
}

/** Rend un preset SVG ou un élément React personnalisé. */
const ButtonIcon: React.FC<ButtonIconProps> = React.memo(
  ({ icon, sideStyle, iconFilter }) => {
    if (!icon) return null;

    if (isButtonIconPreset(icon)) {
      const isColored = COLORED_BUTTON_ICONS.has(icon);

      return (
        <View style={sideStyle}>
          <Image
            src={BUTTON_ICONS[icon]}
            width={20}
            height={20}
            alt=""
            style={isColored ? undefined : { filter: iconFilter }}
          />
        </View>
      );
    }

    return <View style={sideStyle}>{icon}</View>;
  }
);
ButtonIcon.displayName = 'ButtonIcon';

/** Icône de fermeture composée de deux barres inclinées à ±45°. */
const CloseCrossIcon: React.FC<{ color: string }> = React.memo(({ color }) => (
  <View style={styles.closeCrossIcon}>
    <View
      style={[
        styles.closeCrossLine,
        { backgroundColor: color, transform: [{ rotate: '45deg' }] },
      ]}
    />
    <View
      style={[
        styles.closeCrossLine,
        { backgroundColor: color, transform: [{ rotate: '-45deg' }] },
      ]}
    />
  </View>
));
CloseCrossIcon.displayName = 'CloseCrossIcon';

interface ButtonContentProps {
  label?: string;
  subtitle?: string;
  size: ButtonSize;
  leftIcon?: ButtonIconProp;
  rightIcon?: ButtonIconProp;
  iconFilter: string;
  variantStyle: ResolvedButtonVariantStyle;
  labelStyle?: StyleProp<TextStyle>;
}

/** Rend le contenu textuel et iconographique principal du bouton. */
const ButtonContent: React.FC<ButtonContentProps> = React.memo(
  ({
    label,
    subtitle,
    size,
    leftIcon,
    rightIcon,
    iconFilter,
    variantStyle,
    labelStyle,
  }) => {
    const hasText = Boolean(label || subtitle);

    return (
      <View style={styles.contentRow}>
        <ButtonIcon
          icon={leftIcon}
          sideStyle={hasText ? styles.leftIcon : undefined}
          iconFilter={iconFilter}
        />

        {hasText ? (
          <View style={styles.textContainer}>
            {label ? (
              <Text
                style={[
                  styles[`label_${size}`],
                  { color: variantStyle.textColor },
                  labelStyle,
                ]}
                numberOfLines={1}
              >
                {label}
              </Text>
            ) : null}

            {subtitle ? (
              <Text
                style={[
                  styles[`subtitle_${size}`],
                  {
                    color: variantStyle.subtitleColor,
                    fontVariant: ['tabular-nums'],
                  },
                ]}
                numberOfLines={1}
              >
                {subtitle}
              </Text>
            ) : null}
          </View>
        ) : null}

        <ButtonIcon
          icon={rightIcon}
          sideStyle={hasText ? styles.rightIcon : undefined}
          iconFilter={iconFilter}
        />
      </View>
    );
  }
);
ButtonContent.displayName = 'ButtonContent';

/* ============================================================================
 * Composant principal
 * ========================================================================== */

export const Button: React.FC<ButtonProps> = React.memo(
  ({
    label,
    subtitle,
    onPress,
    variant = 'primary',
    shape = 'rounded',
    size = 'md',
    bordered,
    leftIcon,
    rightIcon,
    closeButton = false,
    backButton = false,
    disabled = false,
    loading = false,
    roundedSide = 'all',
    style,
    labelStyle,
    accessibilityLabel,
    hitSlop,
  }) => {
    const { theme } = useAppTheme();
    const { colors, primitives } = theme;

    const isInteractive = !disabled && !loading;
    const borderWidth = primitives['border width_border-thin'];

    const hasBorder = useMemo(() => {
      if (bordered !== undefined) return bordered;
      if (closeButton || backButton) return false;
      return variant === 'outline' || variant === 'inverse';
    }, [bordered, closeButton, backButton, variant]);

    const radiusStyle = useMemo(
      () => resolveButtonRadiusStyle(shape, roundedSide, primitives),
      [shape, roundedSide, primitives]
    );

    const effectiveVariant: ButtonVariant =
      (closeButton || backButton) && bordered === undefined ? 'ghost' : variant;

    const variantStyle = useMemo(
      () =>
        resolveButtonVariantStyle(
          effectiveVariant,
          disabled,
          hasBorder,
          borderWidth,
          colors,
          primitives
        ),
      [effectiveVariant, disabled, hasBorder, borderWidth, colors, primitives]
    );

    const iconFilter = useMemo(
      () => resolveIconFilter(variantStyle.textColor, primitives['color_neutral_0']),
      [variantStyle.textColor, primitives]
    );

    const getPressableStyle = useCallback(
      ({ pressed }: { pressed: boolean }): StyleProp<ViewStyle> => {
        if (backButton) {
          return [
            styles.backButtonBase,
            styles.webPointer,
            pressed && isInteractive && styles.pressed,
            style,
          ];
        }

        return [
          closeButton ? styles.closeBase : [styles.base, styles[`size_${size}`]],
          styles.webPointer,
          radiusStyle,
          {
            backgroundColor: variantStyle.backgroundColor,
            borderColor: variantStyle.borderColor,
            borderWidth: variantStyle.borderWidth,
          },
          pressed && isInteractive && styles.pressed,
          style,
        ];
      },
      [backButton, closeButton, size, radiusStyle, variantStyle, isInteractive, style]
    );

    const resolvedAccessibilityLabel =
      accessibilityLabel ??
      label ??
      (backButton ? 'Retour' : closeButton ? 'Fermer' : undefined);

    const resolvedHitSlop =
      hitSlop ?? (backButton || closeButton ? 12 : undefined);

    const renderInnerContent = () => {
      if (loading) {
        return (
          <ActivityIndicator
            color={
              backButton ? colors['colors_text_secondary'] : variantStyle.textColor
            }
            size="small"
          />
        );
      }

      if (backButton) {
        return (
          <Text
            style={[
              styles.backButtonText,
              { color: colors['colors_text_secondary'] },
              labelStyle,
            ]}
            numberOfLines={1}
          >
            {label ?? '← Retour'}
          </Text>
        );
      }

      if (closeButton) {
        return <CloseCrossIcon color={variantStyle.textColor} />;
      }

      return (
        <ButtonContent
          label={label}
          subtitle={subtitle}
          size={size}
          leftIcon={leftIcon}
          rightIcon={rightIcon}
          iconFilter={iconFilter}
          variantStyle={variantStyle}
          labelStyle={labelStyle}
        />
      );
    };

    return (
      <Pressable
        onPress={onPress}
        disabled={!isInteractive}
        hitSlop={resolvedHitSlop}
        accessibilityRole="button"
        accessibilityLabel={resolvedAccessibilityLabel}
        accessibilityState={{ disabled: !isInteractive, busy: loading }}
        style={getPressableStyle}
      >
        {renderInnerContent()}
      </Pressable>
    );
  }
);
Button.displayName = 'Button';

export default Button;
