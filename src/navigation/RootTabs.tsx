import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Platform, Text } from 'react-native';

import { GenerateScreen } from '@/features/generate/GenerateScreen';
import { HistoryScreen } from '@/features/history/HistoryScreen';
import { ScanScreen } from '@/features/scan/ScanScreen';
import { colors } from '@/ui/tokens';

/**
 * Root navigation: the three surfaces of the product (plan §3 module layout) as
 * bottom tabs. Icons are simple glyphs to keep the scaffold dependency-light;
 * a dedicated icon set is a Phase-9 polish item.
 */
export type RootTabParamList = {
  Generate: undefined;
  Scan: undefined;
  History: undefined;
};

const Tab = createBottomTabNavigator<RootTabParamList>();

const GLYPHS: Record<keyof RootTabParamList, string> = {
  Generate: '◧',
  Scan: '⛶',
  History: '≡',
};

export function RootTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: Platform.OS !== 'web',
        tabBarActiveTintColor: colors.accent,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarIcon: ({ color, size }) => (
          <Text style={{ color, fontSize: size }} accessibilityElementsHidden>
            {GLYPHS[route.name]}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="Generate" component={GenerateScreen} />
      <Tab.Screen name="Scan" component={ScanScreen} />
      <Tab.Screen name="History" component={HistoryScreen} />
    </Tab.Navigator>
  );
}
