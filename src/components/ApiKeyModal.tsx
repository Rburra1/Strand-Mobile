import { Ionicons } from '@expo/vector-icons';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { validateApiKey } from '../lib/api';
import { useStore } from '../lib/store';
import { colors, fonts, radii, spacing, text as t } from '../lib/theme';

export function ApiKeyModal() {
  const open = useStore((s) => s.apiKeyModalOpen);
  const existingKey = useStore((s) => s.apiKey);
  const setApiKey = useStore((s) => s.setApiKey);
  const closeModal = useStore((s) => s.closeApiKeyModal);

  const [value, setValue] = useState(existingKey ?? '');
  const [status, setStatus] = useState<'idle' | 'validating' | 'invalid'>('idle');

  useEffect(() => {
    if (open) {
      setValue(existingKey ?? '');
      setStatus('idle');
    }
  }, [open, existingKey]);

  const onSave = async () => {
    const trimmed = value.trim();
    if (!trimmed.startsWith('sk-')) {
      setStatus('invalid');
      return;
    }
    setStatus('validating');
    const ok = await validateApiKey(trimmed);
    if (!ok) {
      setStatus('invalid');
      return;
    }
    setApiKey(trimmed);
    setStatus('idle');
    closeModal();
  };

  const onClear = () => {
    setApiKey(null);
    setValue('');
    setStatus('idle');
  };

  return (
    <Modal
      visible={open}
      transparent
      animationType="fade"
      onRequestClose={() => existingKey && closeModal()}
    >
      <View style={styles.backdrop}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.kav}
        >
          <View style={styles.card}>
            <ScrollView keyboardShouldPersistTaps="handled">
              <View style={styles.header}>
                <View style={styles.iconWrap}>
                  <Ionicons name="key" size={16} color={colors.clay.DEFAULT} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.title}>Bring your own key</Text>
                  <Text style={styles.subtitle}>byok · stays in your phone</Text>
                </View>
                {existingKey && (
                  <Pressable onPress={closeModal} style={styles.closeBtn} hitSlop={12}>
                    <Ionicons name="close" size={18} color={colors.ink[300]} />
                  </Pressable>
                )}
              </View>

              <Text style={styles.body}>
                Strand is a public demo. To keep API costs bounded, you bring your own
                Anthropic key. It is stored only in this app's local storage and sent
                only to the Anthropic API via this app's edge proxy. It is never
                logged or persisted server-side.
              </Text>

              <Text style={styles.label}>Anthropic API key</Text>
              <TextInput
                value={value}
                onChangeText={(v) => {
                  setValue(v);
                  if (status === 'invalid') setStatus('idle');
                }}
                placeholder="sk-ant-..."
                placeholderTextColor={colors.ink[500]}
                style={styles.input}
                secureTextEntry
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={onSave}
              />
              {status === 'invalid' && (
                <Text style={styles.invalid}>
                  Key rejected by Anthropic. Check format and permissions.
                </Text>
              )}

              <Pressable
                onPress={() =>
                  WebBrowser.openBrowserAsync('https://console.anthropic.com/settings/keys')
                }
                style={styles.linkRow}
              >
                <Text style={styles.linkText}>Don't have one? Create a key </Text>
                <Ionicons name="open-outline" size={11} color={colors.clay.DEFAULT} />
              </Pressable>
            </ScrollView>

            <View style={styles.footer}>
              {existingKey ? (
                <Pressable onPress={onClear} hitSlop={8}>
                  <Text style={styles.removeText}>Remove key</Text>
                </Pressable>
              ) : (
                <View />
              )}

              <View style={styles.footerRight}>
                {existingKey && (
                  <Pressable onPress={closeModal} style={styles.cancelBtn}>
                    <Text style={styles.cancelText}>Cancel</Text>
                  </Pressable>
                )}
                <Pressable
                  onPress={onSave}
                  disabled={status === 'validating' || !value.trim()}
                  style={[
                    styles.saveBtn,
                    (status === 'validating' || !value.trim()) && styles.saveBtnDisabled,
                  ]}
                >
                  {status === 'validating' ? (
                    <ActivityIndicator color={colors.ink[950]} size="small" />
                  ) : (
                    <Text style={styles.saveText}>Save key</Text>
                  )}
                </Pressable>
              </View>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(14,13,11,0.85)',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  kav: { flex: 0 },
  card: {
    backgroundColor: colors.ink[900],
    borderRadius: radii.xl,
    borderWidth: 1,
    borderColor: colors.ink[700],
    overflow: 'hidden',
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
    padding: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.ink[800],
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    backgroundColor: 'rgba(204,120,92,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(204,120,92,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.ink[50],
  },
  subtitle: {
    ...t.metaLabel,
    marginTop: 2,
  },
  closeBtn: {
    width: 28,
    height: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.sm,
  },
  body: {
    ...t.body,
    color: colors.ink[200],
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  label: {
    ...t.metaLabel,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xs,
  },
  input: {
    marginHorizontal: spacing.lg,
    paddingHorizontal: spacing.md,
    paddingVertical: 12,
    backgroundColor: colors.ink[850],
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.ink[700],
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.ink[50],
  },
  invalid: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.clay.DEFAULT,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  linkText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.clay.DEFAULT,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.ink[800],
    backgroundColor: 'rgba(20,19,17,0.6)',
  },
  removeText: {
    fontFamily: fonts.mono,
    fontSize: 11,
    color: colors.ink[400],
  },
  footerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  cancelBtn: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  cancelText: {
    ...t.body,
    fontSize: 14,
    color: colors.ink[200],
  },
  saveBtn: {
    backgroundColor: colors.clay.DEFAULT,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    minWidth: 90,
    alignItems: 'center',
  },
  saveBtnDisabled: {
    backgroundColor: colors.ink[700],
  },
  saveText: {
    ...t.buttonLabel,
  },
});
