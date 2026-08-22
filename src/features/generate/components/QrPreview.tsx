import React, { forwardRef } from 'react';
import { StyleSheet, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { EccLevel } from '@/lib/qr/ecc';
import { Text } from '@/ui/primitives';
import { colors, radius, spacing } from '@/ui/tokens';
import { politeLiveRegion } from '@/ui/a11y';

/**
 * The live QR preview (plan §4).
 *
 * Renders as an SVG so redraw is cheap and the exported PNG is crisp at any
 * size. The empty state shows a neutral placeholder — never a broken code.
 * A polite live region announces "QR code updated" for screen-reader users,
 * debounced upstream so it does not fire on every keystroke.
 *
 * `displaySize` is the on-screen size; the exported image uses the size from
 * the form state, decoupling how big the preview looks from how big the file is.
 */
export interface QrPreviewProps {
  content: string;
  foreground: string;
  background: string;
  ecc: EccLevel;
  quietZone: boolean;
  displaySize: number;
}

export type QrRef = { toDataURL: (cb: (data: string) => void) => void };

export const QrPreview = forwardRef<QrRef, QrPreviewProps>(function QrPreview(
  { content, foreground, background, ecc, quietZone, displaySize },
  ref,
) {
  const hasContent = content.trim().length > 0;
  const live = politeLiveRegion();

  return (
    <View style={styles.wrap}>
      <View
        style={[
          styles.frame,
          { width: displaySize + spacing.lg * 2, backgroundColor: background },
        ]}
        {...live}
        accessibilityLabel={
          hasContent
            ? `QR code updated. ${content.trim().length} characters encoded.`
            : 'QR code preview. Enter text or a URL to generate a code.'
        }
      >
        {hasContent ? (
          <QRCode
            value={content}
            size={displaySize}
            color={foreground}
            backgroundColor={background}
            ecl={ecc}
            quietZone={quietZone ? Math.round(displaySize * 0.06) : 0}
            getRef={(c: QrRef) => {
              if (typeof ref === 'function') ref(c);
              else if (ref) ref.current = c;
            }}
          />
        ) : (
          <Placeholder size={displaySize} />
        )}
      </View>
    </View>
  );
});

/** A calm, obviously-empty pattern shown before the user types anything. */
function Placeholder({ size }: { size: number }) {
  return (
    <View
      style={[styles.placeholder, { width: size, height: size }]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Text variant="caption" color={colors.textMuted} style={styles.placeholderText}>
        Your QR code will appear here
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  frame: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  placeholder: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 2,
    borderColor: colors.border,
    borderStyle: 'dashed',
    backgroundColor: colors.surfaceAlt,
  },
  placeholderText: { textAlign: 'center', paddingHorizontal: spacing.lg },
});
