import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fonts, spacing, text as t } from '../lib/theme';
import type { Message } from '../lib/types';

interface Props {
  message: Message;
  isStreaming: boolean;
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString(undefined, {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const MessageBubble = memo(function MessageBubble({ message, isStreaming }: Props) {
  const isUser = message.role === 'user';
  const showCursor = isStreaming && !isUser;

  return (
    <View style={styles.wrap}>
      <View style={styles.header}>
        <Text style={[t.metaLabel, isUser ? styles.userLabel : styles.assistantLabel]}>
          {isUser ? 'You' : 'Claude'}
        </Text>
        <Text style={t.meta}>{formatTime(message.createdAt)}</Text>
      </View>

      <View style={[styles.body, isUser ? styles.userBody : styles.assistantBody]}>
        <Text style={[t.body, isUser && styles.userText]} selectable>
          {message.content}
          {showCursor && message.content.length === 0 ? '\u00A0' : ''}
          {showCursor && (
            <Text style={styles.cursor} selectable={false}>▋</Text>
          )}
        </Text>
      </View>

      {!isUser && message.meta && !isStreaming && (
        <View style={styles.metaFooter}>
          {message.meta.model && (
            <Text style={t.meta}>
              <Text style={styles.metaLabelInline}>model </Text>
              {message.meta.model.replace(/^claude-/, '')}
            </Text>
          )}
          {typeof message.meta.outputTokens === 'number' && (
            <Text style={t.meta}>
              <Text style={styles.metaLabelInline}>out </Text>
              {message.meta.outputTokens}t
            </Text>
          )}
          {typeof message.meta.inputTokens === 'number' && (
            <Text style={t.meta}>
              <Text style={styles.metaLabelInline}>in </Text>
              {message.meta.inputTokens}t
            </Text>
          )}
          {typeof message.meta.latencyMs === 'number' && (
            <Text style={t.meta}>
              <Text style={styles.metaLabelInline}>latency </Text>
              {(message.meta.latencyMs / 1000).toFixed(2)}s
            </Text>
          )}
        </View>
      )}
    </View>
  );
});

const styles = StyleSheet.create({
  wrap: {
    marginBottom: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  userLabel: { color: colors.ink[400] },
  assistantLabel: { color: colors.clay.DEFAULT },
  body: {
    paddingLeft: spacing.lg,
    borderLeftWidth: 2,
  },
  userBody: { borderLeftColor: colors.ink[600] },
  assistantBody: { borderLeftColor: colors.clay.DEFAULT },
  userText: { color: colors.ink[100] },
  cursor: {
    color: colors.clay.DEFAULT,
    fontFamily: fonts.mono,
  },
  metaFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
    paddingLeft: spacing.lg,
    marginTop: spacing.sm,
  },
  metaLabelInline: { color: colors.ink[400] },
});
