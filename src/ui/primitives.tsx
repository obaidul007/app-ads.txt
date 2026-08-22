import React from 'react';
import {
  Pressable,
  PressableProps,
  StyleSheet,
  Text as RNText,
  TextProps,
  View,
  ViewProps,
} from 'react-native';

import { colors, MIN_TARGET, radius, spacing, typography } from './tokens';

/**
 * Shared UI primitives with accessible defaults baked in (plan §6):
 * visible labels, 44×44 minimum targets, and a consistent type scale.
 */

type TextVariant = keyof typeof typography;

export function Text({
  variant = 'body',
  color,
  style,
  ...rest
}: TextProps & { variant?: TextVariant; color?: string }) {
  return (
    <RNText
      style={[typography[variant], { color: color ?? colors.text }, style]}
      {...rest}
    />
  );
}

export function Card({ style, ...rest }: ViewProps) {
  return <View style={[styles.card, style]} {...rest} />;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  disabled,
  accessibilityLabel,
  style,
  ...rest
}: PressableProps & {
  title: string;
  variant?: 'primary' | 'secondary';
  accessibilityLabel?: string;
}) {
  const isPrimary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => [
        styles.button,
        isPrimary ? styles.buttonPrimary : styles.buttonSecondary,
        pressed && !disabled ? styles.buttonPressed : null,
        disabled ? styles.buttonDisabled : null,
        typeof style === 'function' ? undefined : style,
      ]}
      {...rest}
    >
      <Text
        variant="label"
        color={isPrimary ? colors.textInverse : colors.text}
      >
        {title}
      </Text>
    </Pressable>
  );
}

/**
 * A labelled field wrapper. The label is a real, persistent element above the
 * control (never a placeholder), satisfying the labelling requirement in §6.
 */
export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.field}>
      <Text variant="label" accessibilityRole="text">
        {label}
      </Text>
      {hint ? (
        <Text variant="caption" color={colors.textMuted}>
          {hint}
        </Text>
      ) : null}
      <View style={styles.fieldControl}>{children}</View>
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
  },
  button: {
    minHeight: MIN_TARGET,
    minWidth: MIN_TARGET,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonPrimary: { backgroundColor: colors.accent },
  buttonSecondary: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  buttonPressed: { opacity: 0.85 },
  buttonDisabled: { opacity: 0.4 },
  field: { gap: spacing.xs },
  fieldControl: { marginTop: spacing.xs },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
});
