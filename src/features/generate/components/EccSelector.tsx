import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ECC_LEVELS, EccLevel, eccInfo } from '@/lib/qr/ecc';
import { Text } from '@/ui/primitives';
import { colors, MIN_TARGET, radius, spacing } from '@/ui/tokens';
import { radioA11y } from '@/ui/a11y';

/**
 * Error-correction selector (plan §4, §6): a segmented control that is a proper
 * radio group. Each option carries a one-line, plain-language description so the
 * control users understand least is explained in outcomes, not percentages.
 */
export interface EccSelectorProps {
  value: EccLevel;
  onChange: (level: EccLevel) => void;
}

export function EccSelector({ value, onChange }: EccSelectorProps) {
  const selected = eccInfo(value);

  return (
    <View
      accessibilityRole="radiogroup"
      accessibilityLabel="Error correction level"
      style={styles.wrap}
    >
      <Text variant="label">Error correction</Text>
      <View style={styles.segments}>
        {ECC_LEVELS.map((info) => {
          const active = info.level === value;
          return (
            <Pressable
              key={info.level}
              onPress={() => onChange(info.level)}
              style={[styles.segment, active ? styles.segmentActive : null]}
              {...radioA11y(`${info.level}. ${info.label}. ${info.guidance}`, active)}
            >
              <Text
                variant="label"
                color={active ? colors.textInverse : colors.text}
              >
                {info.level}
              </Text>
            </Pressable>
          );
        })}
      </View>
      <Text variant="caption" color={colors.textMuted}>
        {selected.label} · ~{Math.round(selected.recovery * 100)}% recovery — {selected.guidance}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: spacing.xs },
  segments: {
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  segment: {
    flex: 1,
    minHeight: MIN_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
  },
  segmentActive: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
});
