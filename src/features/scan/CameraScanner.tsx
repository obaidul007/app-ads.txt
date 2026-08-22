import {
  BarcodeScanningResult,
  CameraView,
  useCameraPermissions,
} from 'expo-camera';
import * as Haptics from 'expo-haptics';
import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Linking,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CameraScannerProps } from './cameraScannerTypes';
import { Button, Text } from '@/ui/primitives';
import { colors, MIN_TARGET, radius, spacing } from '@/ui/tokens';

/**
 * Native live camera scanner (plan §5, Phase 4).
 *
 * Opens directly on a full-bleed viewfinder with a reticle — no intermediate
 * screen. A torch toggle sits within thumb reach, and the moment a code locks a
 * haptic tap fires so the user can stop aiming. Permission denial is handled
 * with a clear explanation and a deep link to system settings, never a dead
 * end. The reticle's scan-line animation is suppressed under reduce-motion (§6).
 *
 * Only QR is scanned, and the first lock wins: the camera is frozen (`active`
 * false) as soon as a code is read so the parent can route the result.
 */
export function CameraScanner({ onScanned, onCancel }: CameraScannerProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [locked, setLocked] = useState(false);
  const lockRef = useRef(false);
  const insets = useSafeAreaInsets();

  const handleScan = (result: BarcodeScanningResult) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setLocked(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
      () => undefined,
    );
    onScanned(result.data);
  };

  // Permission still loading.
  if (!permission) {
    return <Centered>Preparing the camera…</Centered>;
  }

  // Never asked yet — offer to ask.
  if (!permission.granted && permission.canAskAgain) {
    return (
      <Centered>
        <Text variant="heading" color={colors.textInverse}>
          Camera access
        </Text>
        <Text variant="body" color={colors.textInverse} style={styles.centerText}>
          QR Studio needs the camera to scan codes. Nothing is recorded or uploaded.
        </Text>
        <Button title="Allow camera" onPress={requestPermission} />
        <Button title="Not now" variant="secondary" onPress={onCancel} />
      </Centered>
    );
  }

  // Denied and can't ask again — send them to settings.
  if (!permission.granted) {
    return (
      <Centered>
        <Text variant="heading" color={colors.textInverse}>
          Camera is turned off
        </Text>
        <Text variant="body" color={colors.textInverse} style={styles.centerText}>
          Enable camera access for QR Studio in system settings, or scan from a saved image instead.
        </Text>
        <Button title="Open settings" onPress={() => Linking.openSettings().catch(() => undefined)} />
        <Button title="Back" variant="secondary" onPress={onCancel} />
      </Centered>
    );
  }

  return (
    <View style={styles.root}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        active={!locked}
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={locked ? undefined : handleScan}
      />

      <Reticle />

      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <Pressable
          onPress={onCancel}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Close the camera"
        >
          <Text variant="heading" color={colors.textInverse}>
            ✕
          </Text>
        </Pressable>
      </View>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + spacing.lg }]}>
        <Pressable
          onPress={() => setTorch((t) => !t)}
          style={[styles.torch, torch ? styles.torchOn : null]}
          accessibilityRole="button"
          accessibilityLabel={torch ? 'Turn torch off' : 'Turn torch on'}
          accessibilityState={{ selected: torch }}
        >
          <Text variant="heading" color={torch ? colors.text : colors.textInverse}>
            🔦
          </Text>
        </Pressable>
        <Text variant="caption" color={colors.textInverse} style={styles.hint}>
          Point the camera at a QR code
        </Text>
      </View>
    </View>
  );
}

/** The framing reticle with an animated scan line (suppressed under reduce-motion). */
function Reticle() {
  const anim = useRef(new Animated.Value(0)).current;
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((v) => mounted && setReduceMotion(v))
      .catch(() => undefined);
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(anim, {
          toValue: 1,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(anim, {
          toValue: 0,
          duration: 1800,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [anim, reduceMotion]);

  const translateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [8, RETICLE_SIZE - 8],
  });

  return (
    <View style={styles.overlay} pointerEvents="none">
      <View style={styles.reticle}>
        {!reduceMotion ? (
          <Animated.View style={[styles.scanLine, { transform: [{ translateY }] }]} />
        ) : null}
      </View>
    </View>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return <View style={styles.centered}>{children}</View>;
}

const RETICLE_SIZE = 260;

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000' },
  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  reticle: {
    width: RETICLE_SIZE,
    height: RETICLE_SIZE,
    borderRadius: radius.lg,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.9)',
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  scanLine: {
    height: 2,
    marginHorizontal: 8,
    backgroundColor: colors.accent,
    borderRadius: 2,
  },
  topBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconButton: {
    width: MIN_TARGET,
    height: MIN_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  torch: {
    width: 64,
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  torchOn: { backgroundColor: 'rgba(255,255,255,0.9)' },
  hint: {
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  centered: {
    flex: 1,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    gap: spacing.md,
  },
  centerText: { textAlign: 'center' },
});
