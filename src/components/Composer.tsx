import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useStreamingChat } from '../hooks/useStreamingChat';
import { useStore } from '../lib/store';
import { colors, fonts, radii, spacing, text as t } from '../lib/theme';

export function Composer() {
  const [value, setValue] = useState('');
  const isStreaming = useStore((s) => s.isStreaming);
  const apiKey = useStore((s) => s.apiKey);
  const error = useStore((s) => s.streamingError);
  const openApiKeyModal = useStore((s) => s.openApiKeyModal);
  const { send, stop } = useStreamingChat();

  const onSubmit = () => {
    if (isStreaming) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      stop();
      return;
    }
    if (!apiKey) {
      openApiKeyModal();
      return;
    }
    const trimmed = value.trim();
    if (!trimmed) return;
    setValue('');
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    send(trimmed);
  };

  const placeholder = apiKey
    ? 'Ask anything…'
    : 'Add your Anthropic API key to start chatting';

  const buttonDisabled = !apiKey ? false : !isStreaming && !value.trim();

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 16}
    >
      {error && (
        <View style={styles.error}>
          <Text style={styles.errorText}>stream error · {error}</Text>
        </View>
      )}

      <View style={styles.wrap}>
        <View style={[styles.inputCard, !apiKey && styles.inputCardWarn]}>
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder={placeholder}
            placeholderTextColor={colors.ink[500]}
            style={styles.input}
            multiline
            maxLength={4000}
            editable={!!apiKey || true /* allow typing even before key for UX */}
          />
          <View style={styles.inputFooter}>
            <View style={{ flex: 1 }}>
              {!apiKey ? (
                <Pressable onPress={openApiKeyModal}>
                  <Text style={[t.meta, { color: colors.clay.DEFAULT }]}>tap to add API key</Text>
                </Pressable>
              ) : isStreaming ? (
                <Text style={[t.meta, { color: colors.clay.DEFAULT }]}>streaming…</Text>
              ) : (
                <Text style={t.meta}>{value.length}/4000</Text>
              )}
            </View>
            <Pressable
              onPress={onSubmit}
              disabled={buttonDisabled}
              style={({ pressed }) => [
                styles.sendButton,
                buttonDisabled && styles.sendButtonDisabled,
                pressed && !buttonDisabled && styles.sendButtonPressed,
              ]}
            >
              <Ionicons
                name={!apiKey ? 'key' : isStreaming ? 'square' : 'arrow-up'}
                size={18}
                color={buttonDisabled ? colors.ink[500] : colors.ink[950]}
              />
            </Pressable>
          </View>
        </View>

        <Text style={styles.disclaimer}>strand mobile · anthropic claude · responses may be inaccurate</Text>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.lg,
    backgroundColor: colors.ink[950],
  },
  error: {
    marginHorizontal: spacing.lg,
    marginBottom: spacing.sm,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: 'rgba(107,62,46,0.3)',
    borderWidth: 1,
    borderColor: 'rgba(163,94,71,0.4)',
  },
  errorText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.clay.glow,
  },
  inputCard: {
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.ink[700],
    backgroundColor: colors.ink[850],
    padding: spacing.sm,
  },
  inputCardWarn: {
    borderColor: 'rgba(204,120,92,0.3)',
  },
  input: {
    minHeight: 44,
    maxHeight: 200,
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink[50],
    fontFamily: fonts.sans,
  },
  inputFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xs,
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: colors.clay.DEFAULT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: colors.ink[800],
  },
  sendButtonPressed: {
    backgroundColor: colors.clay.glow,
  },
  disclaimer: {
    ...t.meta,
    textAlign: 'center',
    marginTop: spacing.sm,
  },
});
