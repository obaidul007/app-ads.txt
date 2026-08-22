import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { Text } from '@/ui/primitives';
import { colors, spacing } from '@/ui/tokens';

/**
 * Quiet-zone toggle (plan §4). On by default; off is offered for users
 * compositing the code into another design.
 */
export interface QuietZoneToggleProps {
  value: boolean;
  onChange: (on: boolean) => void;
}

export function QuietZoneToggle({ value, onChange }: QuietZoneToggleProps) {
  return (
    <View style={styles.row}>
      <View style={styles.labels}>
        <Text variant="label">Quiet zone</Text>
        <Text variant="caption" color={colors.textMuted}>
          The blank margin scanners need to lock on. Leave on unless you are placing the code in a design.
        </Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        accessibilityLabel="Quiet zone"
        accessibilityRole="switch"
        trackColor={{ true: colors.accent, false: colors.surfaceAlt }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  labels: { flex: 1, gap: spacing.xs },
});
