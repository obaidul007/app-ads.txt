import React from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { SIZE_MAX, SIZE_MIN } from '../hooks/useGenerator';
import { Field, Text } from '@/ui/primitives';
import { colors, MIN_TARGET, radius, spacing } from '@/ui/tokens';
import { fieldA11y } from '@/ui/a11y';

/**
 * Size control (plan §4): a slider for feel and a numeric input for precision,
 * both bound to one value. Range 256–2048 px, default 512. The numeric value
 * is always visible.
 *
 * The slider uses the web range input on web; on native it falls back to
 * stepper buttons so the scaffold stays dependency-light (a dedicated slider
 * component is a Phase-2 polish item). Either way the number stays authoritative.
 */
export interface SizeControlProps {
  value: number;
  onChange: (px: number) => void;
}

const STEP = 64;

export function SizeControl({ value, onChange }: SizeControlProps) {
  const clamp = (n: number) => Math.max(SIZE_MIN, Math.min(SIZE_MAX, Math.round(n)));

  return (
    <Field label="Size" hint={`${SIZE_MIN}–${SIZE_MAX} px`}>
      <View style={styles.row}>
        {Platform.OS === 'web' ? (
          React.createElement('input', {
            type: 'range',
            min: SIZE_MIN,
            max: SIZE_MAX,
            step: STEP,
            value,
            onChange: (e: any) => onChange(clamp(Number(e.target.value))),
            'aria-label': 'Size in pixels',
            style: { flex: 1, accentColor: colors.accent, height: MIN_TARGET },
          })
        ) : (
          <View style={styles.steppers}>
            <Stepper label="Smaller" onPress={() => onChange(clamp(value - STEP))} symbol="−" />
            <Stepper label="Larger" onPress={() => onChange(clamp(value + STEP))} symbol="+" />
          </View>
        )}
        <TextInput
          value={String(value)}
          onChangeText={(t) => {
            const n = Number(t.replace(/[^0-9]/g, ''));
            if (!Number.isNaN(n) && t.length > 0) onChange(clamp(n));
          }}
          keyboardType="number-pad"
          style={styles.numberInput}
          {...fieldA11y('Size in pixels', 'Exported image dimension.')}
        />
        <Text variant="caption" color={colors.textMuted}>
          px
        </Text>
      </View>
    </Field>
  );
}

function Stepper({
  label,
  onPress,
  symbol,
}: {
  label: string;
  onPress: () => void;
  symbol: string;
}) {
  const { Pressable } = require('react-native');
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={styles.stepper}
    >
      <Text variant="heading">{symbol}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  steppers: { flexDirection: 'row', gap: spacing.sm, flex: 1 },
  stepper: {
    minWidth: MIN_TARGET,
    minHeight: MIN_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  numberInput: {
    width: 80,
    minHeight: MIN_TARGET,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.background,
    color: colors.text,
    textAlign: 'right',
    fontFamily: 'Courier',
  },
});
