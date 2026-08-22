import * as ImagePicker from 'expo-image-picker';
import React, { useCallback, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { CameraScanner } from './CameraScanner';
import { decodeImageFromUri } from './decodeImage';
import { ResultView } from './ResultView';
import { addCode } from '@/features/history/historyRepo';
import { classifyPayload } from '@/lib/payload/classify';
import { ClassifiedPayload } from '@/lib/payload/types';
import { Button, Card, Text } from '@/ui/primitives';
import { colors, spacing } from '@/ui/tokens';

type Mode = 'home' | 'camera';

/**
 * The scanner (plan §5).
 *
 * Two first-class entry points: a **live camera** mode (full-bleed viewfinder,
 * reticle, torch, haptic lock feedback) and **scan-from-image** for photos and
 * screenshots. Both feed one pipeline — decode, classify, record — so the
 * result screen and history behave identically however a code was read. Every
 * successful scan is written to history immediately, so nothing is lost if the
 * result is dismissed.
 */
export function ScanScreen() {
  const [mode, setMode] = useState<Mode>('home');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClassifiedPayload | null>(null);

  // Shared pipeline for any decoded string, from camera or gallery.
  const processDecoded = useCallback(async (raw: string) => {
    const classified = classifyPayload(raw);
    setResult(classified);
    setMode('home');
    await addCode({
      kind: 'scanned',
      content: classified.raw,
      payloadType: classified.type,
    }).catch(() => undefined);
  }, []);

  const scanFromGallery = async () => {
    setError(null);
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('QR Studio needs permission to open your photos. You can enable it in system settings.');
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
      await processDecoded(decoded);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not read that image.');
    } finally {
      setBusy(false);
    }
  };

  if (result) {
    return <ResultView payload={result} onScanAnother={() => setResult(null)} />;
  }

  if (mode === 'camera') {
    return (
      <CameraScanner
        onScanned={(raw) => {
          void processDecoded(raw);
        }}
        onCancel={() => setMode('home')}
      />
    );
  }

  return (
    <View style={styles.root}>
      <Text variant="title" style={styles.heading}>
        Scan
      </Text>

      <Card>
        <Text variant="heading">Scan with camera</Text>
        <Text variant="body" color={colors.textMuted}>
          Point your camera at a QR code. It locks the moment a code is in view — with a torch for
          low light. Nothing is recorded or uploaded.
        </Text>
        <Button
          title="Open camera"
          onPress={() => {
            setError(null);
            setMode('camera');
          }}
          accessibilityLabel="Open the camera to scan a QR code"
        />
      </Card>

      <Card>
        <Text variant="heading">Scan from a picture</Text>
        <Text variant="body" color={colors.textMuted}>
          Choose a photo or screenshot that contains a QR code. It is read entirely on your device.
        </Text>
        <Button
          title="Choose an image"
          variant="secondary"
          onPress={scanFromGallery}
          disabled={busy}
          accessibilityLabel="Choose an image from your library to scan"
        />
        {busy ? <ActivityIndicator color={colors.accent} /> : null}
      </Card>

      {error ? (
        <View style={styles.error} accessibilityRole="alert">
          <Text variant="caption" color={colors.danger}>
            {error}
          </Text>
        </View>
      ) : null}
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
