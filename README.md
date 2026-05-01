# Strand Mobile

React Native version of [Strand](https://strand.rithvikburra.com), the streaming chat interface for Claude. Same brand, same engine, native on iOS and Android.

Built with Expo (managed workflow) so the codebase stays pure JS/TS — no Xcode or Android Studio configuration required to develop or test.

## Features

- Streaming chat with token-by-token rendering, mirroring the web app
- Multi-thread persistence via AsyncStorage
- BYOK security model: user API keys stored locally on the device, sent only to the Anthropic API via the Strand edge proxy, never logged server-side
- Per-message telemetry: input/output tokens, latency, model
- Native modal for API key setup with live validation
- Side drawer for thread management (tap menu, long-press to delete)
- Haptic feedback on send/stop
- Custom editorial design system with three-font pairing matching the web brand

## Stack

- Expo 51 (managed) + React Native 0.74 + TypeScript
- expo-router for file-based navigation
- Zustand + AsyncStorage for state
- Same NDJSON streaming protocol as the web Strand
- expo-haptics for tactile feedback
- expo-web-browser for opening Anthropic console

## Quick start

### One-time setup

```bash
./scripts/setup.sh
```

This installs npm deps and downloads the four required fonts (Instrument Serif, Geist, JetBrains Mono).

### Run on iOS Simulator

```bash
npm run ios
```

Requires Xcode installed. First boot of simulator takes ~30s.

### Run on Android Emulator

```bash
npm run android
```

Requires Android Studio with an emulator configured.

### Run on a real phone

```bash
npm start
```

Then install **Expo Go** from the App Store / Play Store on your phone, scan the QR code printed in the terminal. App boots on your device.

This is the fastest path for showing it off — no simulator setup required.

## Architecture

```
app/
  _layout.tsx          Root layout, font loading, ApiKeyModal mount
  index.tsx            Main chat screen with drawer toggle
src/
  components/
    MessageBubble.tsx  Per-message render with telemetry footer
    Composer.tsx       Multiline input with send/stop button
    EmptyState.tsx     Onboarding suggestions
    ApiKeyModal.tsx    BYOK modal with live key validation
    ConversationDrawer.tsx  Thread list, new-thread, key status
  hooks/
    useStreamingChat.ts     Send/stop with AbortController
  lib/
    api.ts             Fetch + NDJSON parser, header-based auth
    store.ts           Zustand store with AsyncStorage persistence
    theme.ts           Colors, fonts, spacing, shared text styles
    types.ts           Message / Conversation interfaces
scripts/
  setup.sh             npm install + font download
```

## Backend

The mobile app calls into the same edge functions that power the web app:

- `https://strand.rithvikburra.com/api/chat`
- `https://strand.rithvikburra.com/api/title`
- `https://strand.rithvikburra.com/api/validate`

The protocol is identical (NDJSON over HTTP with `X-Anthropic-Key` header), so any improvements to the backend automatically benefit both surfaces.

## Engineering notes

- **AsyncStorage instead of localStorage.** RN doesn't have localStorage; AsyncStorage is the standard async key-value store backed by a native database. Zustand's persist middleware works the same way once you swap the storage implementation.
- **Expo `useFonts` for typography.** Web's CSS @font-face doesn't translate to native; Expo's font loader registers TTF files that React Native can reference by family name.
- **`KeyboardAvoidingView` for the composer.** iOS and Android handle keyboard differently; KAV with platform-specific behavior props lifts the input above the on-screen keyboard correctly on both.
- **`ScrollView` instead of `FlatList`.** The chat is short enough that ScrollView's simpler scroll-to-end semantics outweigh FlatList's performance benefits. For 1000+ message threads, swap in FlatList with `inverted={true}`.
- **No reanimated for v0.1.** Native fade transitions on Stack and the cursor's blinking text-only cursor don't need it. v0.2 will add Reanimated for smooth message fade-in animations.

## Roadmap

- Reanimated message fade-in
- Pull-to-refresh on conversation list
- Generative UI (interactive components rendered inline in the chat stream — Pear's actual product surface)
- Voice input via expo-speech
- Share conversation as text/image
- Custom keyboard accessory toolbar (token count, model picker)

## Privacy and security

- API keys live only in AsyncStorage on your device and are sent in the `X-Anthropic-Key` header on each request.
- The Strand edge proxy at `strand.rithvikburra.com` does not log or persist keys.
- Conversation history is stored locally on the device. No server-side conversation database.
- No analytics or telemetry are collected.

## Companion projects

- [Strand](https://strand.rithvikburra.com) — the web version
- [Klotho](https://github.com/Rburra1/Klotho) — the from-scratch transformer trained on Tiny Shakespeare; same architecture family that Claude is built on

Together: Strand is the chat surface. Klotho is the model that powers a stripped-down version of it. Strand Mobile is the native experience.
