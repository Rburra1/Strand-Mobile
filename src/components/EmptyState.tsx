import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, fonts, radii, spacing, text as t } from '../lib/theme';
import { useStreamingChat } from '../hooks/useStreamingChat';
import { useStore } from '../lib/store';

const SUGGESTIONS = [
  { title: 'Explain a concept', body: 'what is paraphrase interposition for covert channels?' },
  { title: 'Draft something short', body: 'draft a friendly intro email to a dental practice owner' },
  { title: 'Reason through a tradeoff', body: 'compare flat-rate vs. per-rebooking pricing for a healthcare SaaS' },
  { title: 'Quick code', body: 'write a typescript debounce hook with a cancel method' },
];

export function EmptyState() {
  const { send } = useStreamingChat();
  const apiKey = useStore((s) => s.apiKey);

  const onPick = (body: string) => {
    if (!apiKey) {
      useStore.getState().openApiKeyModal();
      return;
    }
    send(body);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.h1}>A quiet place</Text>
      <Text style={styles.h1Italic}>to think out loud.</Text>

      <Text style={styles.sub}>
        Streaming chat with Claude. Multi-thread, persistent, on your phone.
      </Text>

      <View style={styles.grid}>
        {SUGGESTIONS.map((s) => (
          <Pressable
            key={s.title}
            onPress={() => onPick(s.body)}
            style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
          >
            <Text style={styles.cardLabel}>{s.title}</Text>
            <Text style={styles.cardBody}>{s.body}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  h1: {
    ...t.serifH1,
    fontSize: 38,
    lineHeight: 44,
    textAlign: 'center',
  },
  h1Italic: {
    fontFamily: fonts.serifItalic,
    fontSize: 38,
    lineHeight: 44,
    color: colors.clay.DEFAULT,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  sub: {
    ...t.body,
    color: colors.ink[300],
    textAlign: 'center',
    marginBottom: spacing.xxl,
  },
  grid: {
    gap: spacing.sm,
  },
  card: {
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.ink[800],
    backgroundColor: 'rgba(20,19,17,0.4)',
  },
  cardPressed: {
    borderColor: colors.clay.DEFAULT,
    backgroundColor: colors.ink[850],
  },
  cardLabel: {
    ...t.metaLabel,
    color: colors.clay.DEFAULT,
    marginBottom: spacing.xs,
  },
  cardBody: {
    ...t.body,
    color: colors.ink[200],
  },
});
