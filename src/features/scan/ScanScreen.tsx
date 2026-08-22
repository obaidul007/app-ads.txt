import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { decodeImageFromUri } from './decodeImage';
import { ResultView } from './ResultView';
import { addCode } from '@/features/history/historyRepo';
import { classifyPayload } from '@/lib/payload/classify';
import { ClassifiedPayload } from '@/lib/payload/types';
import { Button, Card, Text } from '@/ui/primitives';
import { colors, spacing } from '@/ui/tokens';

/**
 * The scanner (plan §5).
 *
 * This first pass ships the gallery-import path as a first-class button — the
 * most requested scanner gap — and classifies whatever it finds. Live camera
 * scanning (viewfinder, torch, haptics, multi-code selection) is scaffolded for
 * Phase 4 and surfaced here as a clearly-labelled "coming soon" entry rather
 * than a dead button.
 *
 * Every successful scan is written to history immediately, so nothing is lost
 * if the user dismisses the result (plan §5).
 */
export function ScanScreen() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClassifiedPayload | null>(null);

  const scanFromGallery = async () => {
    setError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError(
        'QR Studio needs permission to open your photos. You can enable it in system settings.',
      );
      return;
    }

    const picked = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });
    if (picked.canceled || !picked.assets?.[0]?.uri) return;

    setBusy(true);
    try {
      const decoded = await decodeImageFromUri(picked.assets[0].uri);
      if (!decoded) {
        setError('No QR code found in that image. Try a clearer or closer picture.');
        return;
      }
      const classified = classifyPayload(decoded);
      setResult(classified);
      await addCode({
        kind: 'scanned',
        content: classified.raw,
        payloadType: classified.type,
      }).catch(() => undefined);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that image.');
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return <ResultView payload={result} onScanAnother={() => setResult(null)} />;
  }

  return (
    <View style={styles.root}>
      <Text variant="title" style={styles.heading}>
        Scan
      </Text>

      <Card>
        <Text variant="heading">Scan from a picture</Text>
        <Text variant="body" color={colors.textMuted}>
          Choose a photo or screenshot that contains a QR code. It is read entirely on your
          device — nothing is uploaded.
        </Text>
        <Button
          title="Choose an image"
          onPress={scanFromGallery}
          disabled={busy}
          accessibilityLabel="Choose an image from your library to scan"
        />
        {busy ? <ActivityIndicator color={colors.accent} /> : null}
        {error ? (
          <View style={styles.error} accessibilityRole="alert">
            <Text variant="caption" color={colors.danger}>
              {error}
            </Text>
          </View>
        ) : null}
      </Card>

      <Card>
        <Text variant="heading">Live camera</Text>
        <Text variant="body" color={colors.textMuted}>
          Point-and-scan with the camera — viewfinder, torch and instant lock feedback — arrives
          in the next build.
        </Text>
        <Button title="Coming soon" variant="secondary" disabled onPress={() => {}} />
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: spacing.lg, gap: spacing.lg, backgroundColor: colors.background },
  heading: { marginBottom: spacing.xs },
  error: {
    backgroundColor: '#fdecea',
    borderRadius: 6,
    padding: spacing.sm,
  },
});
