import React from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';

import { parseHexColor } from '@/lib/qr/contrast';
import { Field, Text } from '@/ui/primitives';
import { colors, MIN_TARGET, radius, spacing } from '@/ui/tokens';
import { fieldA11y } from '@/ui/a11y';

/**
 * A colour control that is never colour-only (plan §4, §6): a swatch paired
 * with a text hex field, so the control is usable without colour perception
 * and a brand colour can be pasted in directly. On web the swatch is a native
 * `<input type="color">` (rendered by react-native-web); on native it is a
 * tappable swatch that mirrors the hex entry.
 */
export interface ColorFieldProps {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  allowTransparent?: boolean;
}

export function ColorField({ label, value, onChange, allowTransparent }: ColorFieldProps) {
  const valid = parseHexColor(value) !== null;

  return (
    <Field label={label} hint={allowTransparent ? 'Type "transparent" for no background.' : undefined}>
      <View style={styles.row}>
        <Swatch value={value} onChange={onChange} label={label} />
        <TextInput
          value={value}
          onChangeText={onChange}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="#000000"
          placeholderTextColor={colors.textMuted}
          style={[styles.hexInput, !valid && value !== 'transparent' ? styles.invalid : null]}
          {...fieldA11y(`${label} hex value`, 'Enter a colour as a hex code, for example #2f6df6.')}
        />
      </View>
      {!valid && value !== 'transparent' ? (
        <Text variant="caption" color={colors.danger}>
          Enter a valid hex colour (e.g. #2f6df6).
        </Text>
      ) : null}
    </Field>
  );
}

function Swatch({
  value,
  onChange,
  label,
}: {
  value: string;
  onChange: (hex: string) => void;
  label: string;
}) {
  const display = parseHexColor(value) ? value : colors.surfaceAlt;

  if (Platform.OS === 'web') {
    // react-native-web passes unknown props through to the DOM node, so a
    // real colour input gives us the OS picker for free.
    return React.createElement('input', {
      type: 'color',
      value: parseHexColor(value) ? normaliseHex(value) : '#000000',
      onChange: (e: any) => onChange(e.target.value),
      'aria-label': `${label} colour picker`,
      style: {
        width: MIN_TARGET,
        height: MIN_TARGET,
        border: `1px solid ${colors.border}`,
        borderRadius: radius.sm,
        padding: 0,
        cursor: 'pointer',
        background: 'none',
      },
    });
  }

  return (
    <View
      accessibilityLabel={`${label} current colour`}
      style={[styles.swatch, { backgroundColor: display }]}
    />
  );
}

/** Expand #rgb to #rrggbb for the web colour input, which requires 6 digits. */
function normaliseHex(input: string): string {
  const hex = input.trim().replace(/^#/, '');
  if (hex.length === 3) {
    return `#${hex.split('').map((c) => c + c).join('')}`;
  }
  return `#${hex.slice(0, 6)}`;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  swatch: {
    width: MIN_TARGET,
    height: MIN_TARGET,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  hexInput: {
    flex: 1,
    minHeight: MIN_TARGET,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.background,
    color: colors.text,
    fontFamily: 'Courier',
  },
  invalid: { borderColor: colors.danger },
});
