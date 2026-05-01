import { useCallback, useRef } from 'react';
import { useStore, newMessageId } from '../lib/store';
import { generateTitle, streamChat } from '../lib/api';
import type { Message } from '../lib/types';

export function useStreamingChat() {
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(async (userText: string) => {
    const trimmed = userText.trim();
    if (!trimmed) return;

    const state = useStore.getState();

    if (!state.apiKey) {
      state.openApiKeyModal();
      return;
    }

    let conversationId = state.activeId;
    if (!conversationId) {
      conversationId = state.newConversation();
    }

    const userMsg: Message = {
      id: newMessageId(),
      role: 'user',
      content: trimmed,
      createdAt: Date.now(),
    };
    useStore.getState().appendMessage(conversationId, userMsg);

    // Auto-title from first user message.
    const conv = useStore.getState().conversations[conversationId];
    if (conv && conv.title === 'Untitled' && conv.messages.length === 1) {
      generateTitle(trimmed, state.apiKey).then((title) => {
        useStore.getState().renameConversation(conversationId!, title);
      });
    }

    const assistantId = newMessageId();
    const assistantMsg: Message = {
      id: assistantId,
      role: 'assistant',
      content: '',
      createdAt: Date.now(),
    };
    useStore.getState().appendMessage(conversationId, assistantMsg);

    useStore.getState().setStreaming(true);
    useStore.getState().setStreamingError(null);

    const controller = new AbortController();
    abortRef.current = controller;

    const start = Date.now();
    const history = useStore
      .getState()
      .conversations[conversationId].messages.filter((m) => m.id !== assistantId);

    await streamChat(history, state.apiKey, {
      signal: controller.signal,
      onToken: (token) => {
        useStore.getState().appendToken(conversationId!, assistantId, token);
      },
      onMeta: (meta) => {
        useStore.getState().setMessageMeta(conversationId!, assistantId, meta);
      },
      onDone: () => {
        const latencyMs = Date.now() - start;
        useStore.getState().setMessageMeta(conversationId!, assistantId, { latencyMs });
        useStore.getState().setStreaming(false);
        abortRef.current = null;
      },
      onError: (message) => {
        useStore.getState().setStreamingError(message);
        useStore.getState().setStreaming(false);
        abortRef.current = null;
      },
    });
  }, []);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    useStore.getState().setStreaming(false);
  }, []);

  return { send, stop };
}
