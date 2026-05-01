import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Composer } from '../src/components/Composer';
import { ConversationDrawer } from '../src/components/ConversationDrawer';
import { EmptyState } from '../src/components/EmptyState';
import { MessageBubble } from '../src/components/MessageBubble';
import { useStore } from '../src/lib/store';
import { colors, spacing, text as t } from '../src/lib/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const DRAWER_WIDTH = Math.min(320, SCREEN_WIDTH * 0.85);

export default function ChatScreen() {
  const conv = useStore((s) =>
    s.activeId ? s.conversations[s.activeId] : null
  );
  const isStreaming = useStore((s) => s.isStreaming);
  const apiKey = useStore((s) => s.apiKey);
  const order = useStore((s) => s.order);
  const newConversation = useStore((s) => s.newConversation);
  const openApiKeyModal = useStore((s) => s.openApiKeyModal);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const scrollRef = useRef<ScrollView>(null);

  // Bootstrap: ensure a default conversation exists.
  useEffect(() => {
    if (order.length === 0) {
      newConversation();
    }
  }, [order.length, newConversation]);

  // First-run: prompt for API key after a beat.
  useEffect(() => {
    if (!apiKey) {
      const t = setTimeout(() => openApiKeyModal(), 600);
      return () => clearTimeout(t);
    }
  }, []); // run once on mount

  // Auto-scroll on new content.
  useEffect(() => {
    if (conv && conv.messages.length > 0) {
      requestAnimationFrame(() => {
        scrollRef.current?.scrollToEnd({ animated: true });
      });
    }
  }, [conv?.messages]);

  const messageCount = conv?.messages.length ?? 0;
  const isEmpty = messageCount === 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      {/* Top bar */}
      <View style={styles.topBar}>
        <Pressable
          onPress={() => setDrawerOpen(true)}
          hitSlop={12}
          style={styles.iconBtn}
        >
          <Ionicons name="menu" size={22} color={colors.ink[200]} />
        </Pressable>

        <View style={styles.titleWrap}>
          {!isEmpty && conv && (
            <>
              <Text style={t.metaLabel}>Thread</Text>
              <Text style={styles.title} numberOfLines={1}>
                {conv.title}
              </Text>
            </>
          )}
        </View>

        <Pressable
          onPress={() => newConversation()}
          hitSlop={12}
          style={styles.iconBtn}
        >
          <Ionicons name="add" size={22} color={colors.ink[200]} />
        </Pressable>
      </View>

      {/* Body */}
      {isEmpty ? (
        <EmptyState />
      ) : (
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
        >
          {conv?.messages.map((m, idx) => {
            const isLast = idx === conv.messages.length - 1;
            const streamingThis = isStreaming && isLast && m.role === 'assistant';
            return (
              <MessageBubble
                key={m.id}
                message={m}
                isStreaming={streamingThis}
              />
            );
          })}
        </ScrollView>
      )}

      <Composer />

      {/* Drawer */}
      <Modal
        visible={drawerOpen}
        animationType="slide"
        transparent
        onRequestClose={() => setDrawerOpen(false)}
      >
        <View style={styles.drawerBackdrop}>
          <View style={[styles.drawerWrap, { width: DRAWER_WIDTH }]}>
            <SafeAreaView style={{ flex: 1 }} edges={['top', 'bottom']}>
              <ConversationDrawer onClose={() => setDrawerOpen(false)} />
            </SafeAreaView>
          </View>
          <Pressable style={styles.drawerSpacer} onPress={() => setDrawerOpen(false)} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.ink[950],
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.ink[800],
  },
  iconBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleWrap: {
    flex: 1,
    paddingHorizontal: spacing.sm,
  },
  title: {
    ...t.body,
    fontSize: 15,
    color: colors.ink[50],
    marginTop: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
  },
  drawerBackdrop: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  drawerWrap: {
    height: '100%',
    backgroundColor: colors.ink[900],
  },
  drawerSpacer: {
    flex: 1,
  },
});
