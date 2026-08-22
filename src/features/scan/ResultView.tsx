import React from 'react';
import { Linking, ScrollView, StyleSheet, View } from 'react-native';

import { assessLink } from '@/lib/payload/linkSafety';
import { ClassifiedPayload } from '@/lib/payload/types';
import { Button, Card, Divider, Text } from '@/ui/primitives';
import { colors, radius, spacing } from '@/ui/tokens';

/**
 * The scan result (plan §5).
 *
 * Classifies the payload, presents the obvious action first, and always shows
 * the raw text underneath. For links it never auto-navigates: it shows the
 * resolved domain in full, flags punycode and lookalike characters, and
 * requires an explicit tap (plan's safety rule for scanned links).
 */
export interface ResultViewProps {
  payload: ClassifiedPayload;
  onScanAnother: () => void;
}

export function ResultView({ payload, onScanAnother }: ResultViewProps) {
  return (
    <ScrollView contentContainerStyle={styles.pad}>
      <Card>
        <Text variant="caption" color={colors.textMuted}>
          {typeLabel(payload.type)}
        </Text>
        {payload.type === 'url' ? (
          <LinkResult url={payload.fields.url ?? payload.raw} />
        ) : (
          <StructuredResult payload={payload} />
        )}

        <Divider />
        <Text variant="label">Raw content</Text>
        <View style={styles.rawBox}>
          <Text variant="mono" selectable>
            {payload.raw}
          </Text>
        </View>
      </Card>

      <View style={styles.actions}>
        <Button title="Scan another" variant="secondary" onPress={onScanAnother} />
      </View>
    </ScrollView>
  );
}

function LinkResult({ url }: { url: string }) {
  const safety = assessLink(url);
  return (
    <View style={styles.section}>
      <Text variant="heading">{safety.host}</Text>
      <Text variant="caption" color={colors.textMuted} selectable>
        {url}
      </Text>

      {safety.warnings.map((w) => (
        <View key={w} style={styles.warning} accessibilityRole="alert">
          <Text variant="caption" color={colors.danger}>
            {w}
          </Text>
        </View>
      ))}

      <Button
        title="Open in browser"
        onPress={() => Linking.openURL(url).catch(() => undefined)}
        accessibilityLabel={`Open ${safety.host} in the browser`}
      />
      <Text variant="caption" color={colors.textMuted}>
        QR Studio never opens links automatically. Check the address above before you tap.
      </Text>
    </View>
  );
}

function StructuredResult({ payload }: { payload: ClassifiedPayload }) {
  const entries = Object.entries(payload.fields).filter(([, v]) => v);
  return (
    <View style={styles.section}>
      <Text variant="heading">{payload.primaryAction}</Text>
      {entries.map(([key, value]) => (
        <View key={key} style={styles.fieldRow}>
          <Text variant="label" color={colors.textMuted} style={styles.fieldKey}>
            {key}
          </Text>
          <Text variant="body" selectable style={styles.fieldValue}>
            {value}
          </Text>
        </View>
      ))}
      {payload.type === 'payment' ? (
        <Text variant="caption" color={colors.warning}>
          Payment details shown for review. QR Studio never starts a payment for you.
        </Text>
      ) : null}
    </View>
  );
}

function typeLabel(type: ClassifiedPayload['type']): string {
  const labels: Record<ClassifiedPayload['type'], string> = {
    url: 'Link',
    wifi: 'Wi-Fi network',
    vcard: 'Contact',
    calendar: 'Calendar event',
    geo: 'Location',
    phone: 'Phone number',
    sms: 'Text message',
    payment: 'Payment',
    text: 'Text',
  };
  return labels[type];
}

const styles = StyleSheet.create({
  pad: { padding: spacing.lg, gap: spacing.lg },
  section: { gap: spacing.sm },
  rawBox: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: radius.sm,
    padding: spacing.md,
  },
  actions: { alignItems: 'center' },
  fieldRow: { flexDirection: 'row', gap: spacing.sm },
  fieldKey: { width: 96 },
  fieldValue: { flex: 1 },
  warning: {
    backgroundColor: '#fdecea',
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
});
