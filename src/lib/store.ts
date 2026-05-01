import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Conversation, Message } from './types';

interface State {
  conversations: Record<string, Conversation>;
  order: string[];
  activeId: string | null;
  isStreaming: boolean;
  streamingError: string | null;
  apiKey: string | null;
  apiKeyModalOpen: boolean;
}

interface Actions {
  newConversation: () => string;
  setActive: (id: string | null) => void;
  deleteConversation: (id: string) => void;
  renameConversation: (id: string, title: string) => void;
  appendMessage: (conversationId: string, message: Message) => void;
  appendToken: (conversationId: string, messageId: string, token: string) => void;
  setMessageMeta: (conversationId: string, messageId: string, meta: Message['meta']) => void;
  setStreaming: (streaming: boolean) => void;
  setStreamingError: (err: string | null) => void;
  setApiKey: (key: string | null) => void;
  openApiKeyModal: () => void;
  closeApiKeyModal: () => void;
}

const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const blank = (): Conversation => {
  const now = Date.now();
  return {
    id: newId(),
    title: 'Untitled',
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
};

export const useStore = create<State & Actions>()(
  persist(
    (set) => ({
      conversations: {},
      order: [],
      activeId: null,
      isStreaming: false,
      streamingError: null,
      apiKey: null,
      apiKeyModalOpen: false,

      newConversation: () => {
        const c = blank();
        set((s) => ({
          conversations: { ...s.conversations, [c.id]: c },
          order: [c.id, ...s.order],
          activeId: c.id,
          streamingError: null,
        }));
        return c.id;
      },

      setActive: (id) => set({ activeId: id, streamingError: null }),

      deleteConversation: (id) =>
        set((s) => {
          const { [id]: _, ...rest } = s.conversations;
          const order = s.order.filter((x) => x !== id);
          return {
            conversations: rest,
            order,
            activeId: s.activeId === id ? order[0] ?? null : s.activeId,
          };
        }),

      renameConversation: (id, title) =>
        set((s) => ({
          conversations: s.conversations[id]
            ? {
                ...s.conversations,
                [id]: { ...s.conversations[id], title, updatedAt: Date.now() },
              }
            : s.conversations,
        })),

      appendMessage: (conversationId, message) =>
        set((s) => {
          const conv = s.conversations[conversationId];
          if (!conv) return s;
          return {
            conversations: {
              ...s.conversations,
              [conversationId]: {
                ...conv,
                messages: [...conv.messages, message],
                updatedAt: Date.now(),
              },
            },
            order: [conversationId, ...s.order.filter((x) => x !== conversationId)],
          };
        }),

      appendToken: (conversationId, messageId, token) =>
        set((s) => {
          const conv = s.conversations[conversationId];
          if (!conv) return s;
          const messages = conv.messages.map((m) =>
            m.id === messageId ? { ...m, content: m.content + token } : m
          );
          return {
            conversations: {
              ...s.conversations,
              [conversationId]: { ...conv, messages, updatedAt: Date.now() },
            },
          };
        }),

      setMessageMeta: (conversationId, messageId, meta) =>
        set((s) => {
          const conv = s.conversations[conversationId];
          if (!conv) return s;
          const messages = conv.messages.map((m) =>
            m.id === messageId ? { ...m, meta: { ...m.meta, ...meta } } : m
          );
          return {
            conversations: {
              ...s.conversations,
              [conversationId]: { ...conv, messages },
            },
          };
        }),

      setStreaming: (isStreaming) => set({ isStreaming }),
      setStreamingError: (streamingError) => set({ streamingError }),
      setApiKey: (apiKey) => set({ apiKey, streamingError: null }),
      openApiKeyModal: () => set({ apiKeyModalOpen: true }),
      closeApiKeyModal: () => set({ apiKeyModalOpen: false }),
    }),
    {
      name: 'strand-mobile-state-v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({
        conversations: s.conversations,
        order: s.order,
        activeId: s.activeId,
        apiKey: s.apiKey,
      }),
    }
  )
);

export const newMessageId = newId;
