import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { RootTabs } from '@/navigation/RootTabs';

/**
 * QR Studio app root.
 *
 * A QR code generator and universal scanner that works fully offline and asks
 * for no account (plan §1). Shared business logic lives in platform-agnostic
 * hooks under /src/lib; only the rendering surface and export/scan paths differ
 * per platform.
 */
export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <RootTabs />
      </NavigationContainer>
      <StatusBar style="auto" />
    </SafeAreaProvider>
  );
}
