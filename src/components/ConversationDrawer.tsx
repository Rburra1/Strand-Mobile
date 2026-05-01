import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useStore } from '../lib/store';
import { colors, radii, spacing, text as t } from '../lib/theme';

interface Props {
  onClose: () => void;
}

export function ConversationDrawer({ onClose }: Props) {
  const conversations = useStore((s) => s.conversations);
  const order = useStore((s) => s.order);
  const activeId = useStore((s) => s.activeId);
  const apiKey = useStore((s) => s.apiKey);
  const newConversation = useStore((s) => s.newConversation);
  const setActive = useStore((s) => s.setActive);
  const deleteConversation = useStore((s) => s.deleteConversation);
  const openApiKeyModal = useStore((s) => s.openApiKeyModal);

  const onNew = () => {
    newConversation();
    onClose();
  };

  const onPick = (id: string) => {
    setActive(id);
    onClose();
  };

  return (
    <View style={styles.drawer}>
      <View style={styles.header}>
        <View style={styles.brand}>
          <View style={styles.brandIcon}>
            <Text style={styles.brandLetter}>S</Text>
          </View>
          <View>
            <Text style={styles.brandName}>Strand</Text>
            <Text style={t.metaLabel}>v0.1 · mobile</Text>
          </View>
        </View>
        <Pressable onPress={onClose} hitSlop={12} style={styles.closeBtn}>
          <Ionicons name="close" size={20} color={colors.ink[300]} />
        </Pressable>
      </View>

      <Pressable onPress={onNew} style={({ pressed }) => [styles.newBtn, pressed && styles.newBtnPressed]}>
        <Ionicons name="add" size={16} color={colors.ink[300]} />
        <Text style={styles.newBtnText}>New thread</Text>
      </Pressable>

      <Text style={[t.metaLabel, styles.sectionLabel]}>Threads</Text>

      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {order.length === 0 && (
          <Text style={styles.empty}>No threads yet.</Text>
        )}
        {order.map((id) => {
          const c = conversations[id];
          if (!c) return null;
          const isActive = id === activeId;
          return (
            <Pressable
              key={id}
              onPress={() => onPick(id)}
              onLongPress={() => deleteConversation(id)}
              style={({ pressed }) => [
                styles.row,
                isActive && styles.rowActive,
                pressed && styles.rowPressed,
              ]}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.rowTitle, isActive && styles.rowTitleActive]}
                  numberOfLines={1}
                >
                  {c.title}
                </Text>
                <Text style={styles.rowMeta}>
                  {c.messages.length} msg ·{' '}
                  {new Date(c.updatedAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                  })}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <Pressable onPress={openApiKeyModal} style={styles.keyRow}>
        <Ionicons
          name={apiKey ? 'checkmark-circle' : 'key-outline'}
          size={14}
          color={colors.clay.DEFAULT}
        />
        <View style={{ flex: 1, marginLeft: spacing.sm }}>
          <Text style={styles.keyTitle}>
            {apiKey ? 'API key set' : 'Add API key'}
          </Text>
          <Text style={styles.keyMeta}>
            {apiKey ? `${apiKey.slice(0, 7)}…${apiKey.slice(-4)}` : 'required to chat'}
          </Text>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  drawer: {
    flex: 1,
    backgroundColor: colors.ink[900],
    borderRightWidth: 1,
    borderRightColor: colors.ink[800],
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.ink[800],
  },
  brand: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  brandIcon: {
    width: 32,
    height: 32,
    borderRadius: radii.md,
    backgroundColor: 'rgba(204,120,92,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(204,120,92,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandLetter: {
    fontFamily: 'InstrumentSerifItalic',
    fontSize: 18,
    color: colors.clay.DEFAULT,
  },
  brandName: {
    fontFamily: 'InstrumentSerif',
    fontSize: 20,
    color: colors.ink[50],
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    margin: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.ink[700],
    backgroundColor: colors.ink[850],
  },
  newBtnPressed: {
    borderColor: colors.clay.DEFAULT,
  },
  newBtnText: {
    ...t.body,
    fontSize: 14,
    color: colors.ink[100],
  },
  sectionLabel: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.lg,
  },
  empty: {
    ...t.body,
    color: colors.ink[400],
    fontStyle: 'italic',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  row: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: 'transparent',
    marginBottom: 2,
  },
  rowActive: {
    backgroundColor: 'rgba(204,120,92,0.1)',
    borderColor: 'rgba(204,120,92,0.25)',
  },
  rowPressed: {
    backgroundColor: colors.ink[800],
  },
  rowTitle: {
    ...t.body,
    fontSize: 14,
    color: colors.ink[200],
  },
  rowTitleActive: {
    color: colors.ink[50],
  },
  rowMeta: {
    ...t.meta,
    marginTop: 2,
  },
  keyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    margin: spacing.md,
    padding: spacing.md,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.ink[800],
    backgroundColor: 'rgba(20,19,17,0.6)',
  },
  keyTitle: {
    ...t.body,
    fontSize: 13,
    color: colors.ink[100],
  },
  keyMeta: {
    ...t.meta,
    marginTop: 2,
  },
});
