import React, { useRef, useState } from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';

import { ColorField } from './components/ColorField';
import { EccSelector } from './components/EccSelector';
import { QrPreview, QrRef } from './components/QrPreview';
import { QuietZoneToggle } from './components/QuietZoneToggle';
import { SizeControl } from './components/SizeControl';
import { exportPng } from './export/exportPng';
import { TRANSPARENT } from './export/exportTypes';
import { useGenerator } from './hooks/useGenerator';
import { addCode } from '@/features/history/historyRepo';
import { classifyPayload } from '@/lib/payload/classify';
import { Button, Card, Field, Text } from '@/ui/primitives';
import { colors, radius, spacing } from '@/ui/tokens';
import { fieldA11y } from '@/ui/a11y';

/** Breakpoint at which the layout switches from stacked to two columns (§4). */
const WIDE_BREAKPOINT = 720;
const PREVIEW_DISPLAY_SIZE = 240;

/**
 * The generator (plan §4). A two-column split on wide screens that stacks below
 * 720 px, with the preview kept in view: sticky beside the controls on wide,
 * pinned to the top on narrow. Every control change re-renders immediately —
 * there is no "Generate" button.
 */
export function GenerateScreen() {
  const { width } = useWindowDimensions();
  const isWide = width >= WIDE_BREAKPOINT;
  const { state, debouncedContent, actions, contrast, capacity } = useGenerator();
  const qrRef = useRef<QrRef>(null);
  const [status, setStatus] = useState<string | null>(null);

  const onExport = async () => {
    const result = await exportPng({
      content: debouncedContent,
      foreground: state.foreground,
      background: state.background,
      size: state.size,
      ecc: state.ecc,
      quietZone: state.quietZone,
    });
    setStatus(result.message);
    if (result.ok) {
      const classified = classifyPayload(debouncedContent);
      await addCode({
        kind: 'generated',
        content: debouncedContent,
        payloadType: classified.type,
        fg: state.foreground,
        bg: state.background,
        size: state.size,
        ecc: state.ecc,
      }).catch(() => undefined);
    }
  };

  const preview = (
    <View style={isWide ? styles.previewWide : styles.previewNarrow}>
      <QrPreview
        ref={qrRef}
        content={debouncedContent}
        foreground={state.foreground}
        background={state.background === TRANSPARENT ? colors.background : state.background}
        ecc={state.ecc}
        quietZone={state.quietZone}
        displaySize={PREVIEW_DISPLAY_SIZE}
      />
      {contrast.warning ? (
        <Warning text={contrast.warning} />
      ) : null}
      {capacity.message ? <Warning text={capacity.message} tone={capacity.exceeds ? 'danger' : 'warning'} /> : null}
      <Button title="Download PNG" onPress={onExport} accessibilityLabel="Download the QR code as a PNG image" />
      {status ? (
        <Text variant="caption" color={colors.textMuted} style={styles.status}>
          {status}
        </Text>
      ) : null}
    </View>
  );

  const controls = (
    <Card>
      <Field label="Content" hint="A URL or any text. The code updates as you type.">
        <TextInput
          value={state.content}
          onChangeText={actions.setContent}
          placeholder="https://example.com"
          placeholderTextColor={colors.textMuted}
          multiline
          style={styles.contentInput}
          {...fieldA11y('QR code content', 'Enter a URL or free text to encode.')}
        />
        {state.content.length > 200 ? (
          <Text variant="caption" color={colors.textMuted}>
            {state.content.length} characters
          </Text>
        ) : null}
      </Field>

      <View
        accessibilityRole={Platform.OS === 'web' ? ('group' as any) : undefined}
        accessibilityLabel="Colour and size"
        style={styles.group}
      >
        <ColorField label="Foreground" value={state.foreground} onChange={actions.setForeground} />
        <ColorField
          label="Background"
          value={state.background}
          onChange={actions.setBackground}
          allowTransparent
        />
        <SizeControl value={state.size} onChange={actions.setSize} />
      </View>

      <EccSelector value={state.ecc} onChange={actions.setEcc} />
      <QuietZoneToggle value={state.quietZone} onChange={actions.setQuietZone} />
    </Card>
  );

  if (isWide) {
    return (
      <View style={styles.wideRoot}>
        <ScrollView style={styles.wideControls} contentContainerStyle={styles.scrollPad}>
          <Text variant="title" style={styles.heading}>
            Generate
          </Text>
          {controls}
        </ScrollView>
        <View style={styles.widePreviewCol}>{preview}</View>
      </View>
    );
  }

  return (
    <View style={styles.narrowRoot}>
      <View style={styles.pinnedPreview}>{preview}</View>
      <ScrollView contentContainerStyle={styles.scrollPad}>{controls}</ScrollView>
    </View>
  );
}

function Warning({ text, tone = 'warning' }: { text: string; tone?: 'warning' | 'danger' }) {
  return (
    <View
      style={[styles.warning, tone === 'danger' ? styles.warningDanger : null]}
      accessibilityRole="alert"
    >
      <Text variant="caption" color={tone === 'danger' ? colors.danger : colors.warning}>
        {text}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wideRoot: { flex: 1, flexDirection: 'row', backgroundColor: colors.background },
  wideControls: { flex: 1 },
  widePreviewCol: {
    width: 320,
    padding: spacing.lg,
    borderLeftWidth: StyleSheet.hairlineWidth,
    borderLeftColor: colors.border,
    ...(Platform.OS === 'web' ? ({ position: 'sticky', top: 0 } as any) : {}),
  },
  narrowRoot: { flex: 1, backgroundColor: colors.background },
  pinnedPreview: {
    padding: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  previewWide: { gap: spacing.md },
  previewNarrow: { gap: spacing.md, alignItems: 'center' },
  scrollPad: { padding: spacing.lg, gap: spacing.lg },
  heading: { marginBottom: spacing.sm },
  group: { gap: spacing.md },
  contentInput: {
    minHeight: 88,
    padding: spacing.md,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.background,
    color: colors.text,
    textAlignVertical: 'top',
  },
  warning: {
    backgroundColor: colors.warningSurface,
    borderRadius: radius.sm,
    padding: spacing.sm,
  },
  warningDanger: { backgroundColor: '#fdecea' },
  status: { textAlign: 'center' },
});
