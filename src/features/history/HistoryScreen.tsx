import { useFocusEffect } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';

import {
  CodeRecord,
  clearHistory,
  deleteCode,
  listCodes,
  setFavourite,
} from './historyRepo';
import { Button, Card, Text } from '@/ui/primitives';
import { colors, MIN_TARGET, radius, spacing } from '@/ui/tokens';

/**
 * History list (plan §7). Shows generated and scanned codes newest-first, with
 * favourite / delete per row and a "clear history" action. The privacy line
 * states plainly that this data never leaves the device.
 */
export function HistoryScreen() {
  const [items, setItems] = useState<CodeRecord[]>([]);

  const refresh = useCallback(() => {
    listCodes().then(setItems).catch(() => setItems([]));
  }, []);

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const onToggleFavourite = async (item: CodeRecord) => {
    await setFavourite(item.id, !item.favourite).catch(() => undefined);
    refresh();
  };

  const onDelete = async (item: CodeRecord) => {
    await deleteCode(item.id).catch(() => undefined);
    refresh();
  };

  const onClear = async () => {
    await clearHistory().catch(() => undefined);
    refresh();
  };

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text variant="title">History</Text>
        {items.length > 0 ? (
          <Button title="Clear" variant="secondary" onPress={onClear} accessibilityLabel="Clear all history" />
        ) : null}
      </View>
      <Text variant="caption" color={colors.textMuted}>
        Stored only on this device. It never leaves your phone.
      </Text>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listPad}
        ListEmptyComponent={
          <Card>
            <Text variant="body" color={colors.textMuted}>
              Nothing yet. Codes you generate or scan will appear here.
            </Text>
          </Card>
        }
        renderItem={({ item }) => (
          <Row item={item} onFavourite={() => onToggleFavourite(item)} onDelete={() => onDelete(item)} />
        )}
      />
    </View>
  );
}

function Row({
  item,
  onFavourite,
  onDelete,
}: {
  item: CodeRecord;
  onFavourite: () => void;
  onDelete: () => void;
}) {
  return (
    <View style={styles.row}>
      <View style={styles.rowMain}>
        <Text variant="caption" color={colors.textMuted}>
          {item.kind === 'generated' ? 'Generated' : 'Scanned'}
          {item.payloadType ? ` · ${item.payloadType}` : ''} ·{' '}
          {new Date(item.createdAt).toLocaleDateString()}
        </Text>
        <Text variant="body" numberOfLines={2}>
          {item.content}
        </Text>
      </View>
      <Pressable
        onPress={onFavourite}
        style={styles.iconButton}
        accessibilityRole="button"
        accessibilityLabel={item.favourite ? 'Remove from favourites' : 'Add to favourites'}
      >
        <Text variant="heading" color={item.favourite ? colors.accent : colors.textMuted}>
          {item.favourite ? '★' : '☆'}
        </Text>
      </Pressable>
      <Pressable
        onPress={onDelete}
        style={styles.iconButton}
        accessibilityRole="button"
        accessibilityLabel="Delete this entry"
      >
        <Text variant="heading" color={colors.textMuted}>
          ✕
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, padding: spacing.lg, gap: spacing.sm, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  listPad: { paddingVertical: spacing.md, gap: spacing.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
  },
  rowMain: { flex: 1, gap: spacing.xs },
  iconButton: {
    width: MIN_TARGET,
    height: MIN_TARGET,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
