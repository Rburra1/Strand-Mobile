import type { Message } from './types';

/**
 * Strand mobile API client.
 *
 * Calls into the Strand web app's deployed Edge functions at strand.rithvikburra.com.
 * The protocol is identical to the web version: NDJSON over HTTP, three event
 * types (token, meta, done) plus error.
 *
 * React Native quirk: standard `fetch` in RN does support `response.body` as a
 * ReadableStream (since RN 0.72+), but only when `textStreaming: true` is passed
 * via a polyfill. We instead parse the response progressively by chunked reads.
 * If the runtime doesn't support streaming, we fall back to reading the whole
 * response and chunking it ourselves.
 */

const STRAND_API_BASE = 'https://strand.rithvikburra.com';

export interface ChatRequestMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface StreamCallbacks {
  onToken: (token: string) => void;
  onMeta: (meta: { inputTokens?: number; outputTokens?: number; model?: string }) => void;
  onDone: () => void;
  onError: (message: string) => void;
  signal?: AbortSignal;
}

export async function streamChat(
  history: Message[],
  apiKey: string,
  cbs: StreamCallbacks
): Promise<void> {
  try {
    const messages: ChatRequestMessage[] = history.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const res = await fetch(`${STRAND_API_BASE}/api/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Anthropic-Key': apiKey,
      },
      body: JSON.stringify({ messages }),
      signal: cbs.signal,
      // @ts-expect-error react-native-fetch-api hint - tells RN polyfills to enable streaming
      reactNative: { textStreaming: true },
    });

    if (!res.ok) {
      const text = await res.text().catch(() => '');
      cbs.onError(`Server error ${res.status}: ${text || 'no body'}`);
      return;
    }

    // Try ReadableStream first (RN >= 0.72 with proper polyfill).
    if (res.body && typeof res.body.getReader === 'function') {
      await consumeStream(res.body, cbs);
      return;
    }

    // Fallback: read whole response, parse newline-delimited JSON.
    // This loses true streaming on older RN versions but keeps the app working.
    const text = await res.text();
    consumeBuffer(text, cbs);
    cbs.onDone();
  } catch (err: any) {
    if (err?.name === 'AbortError') return;
    cbs.onError(err?.message ?? 'Network error');
  }
}

async function consumeStream(
  body: ReadableStream<Uint8Array>,
  cbs: StreamCallbacks
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    let idx;
    while ((idx = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, idx).trim();
      buffer = buffer.slice(idx + 1);
      if (!line) continue;
      handleLine(line, cbs);
    }
  }
  cbs.onDone();
}

function consumeBuffer(text: string, cbs: StreamCallbacks): void {
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    handleLine(trimmed, cbs);
  }
}

function handleLine(line: string, cbs: StreamCallbacks): void {
  try {
    const evt = JSON.parse(line);
    if (evt.type === 'token') cbs.onToken(evt.value);
    else if (evt.type === 'meta')
      cbs.onMeta({
        inputTokens: evt.input_tokens,
        outputTokens: evt.output_tokens,
        model: evt.model,
      });
    else if (evt.type === 'done') cbs.onDone();
    else if (evt.type === 'error') cbs.onError(evt.message ?? 'stream error');
  } catch {
    // Drop malformed line silently.
  }
}

export async function generateTitle(
  firstUserMessage: string,
  apiKey: string
): Promise<string> {
  try {
    const res = await fetch(`${STRAND_API_BASE}/api/title`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Anthropic-Key': apiKey,
      },
      body: JSON.stringify({ message: firstUserMessage }),
    });
    if (!res.ok) throw new Error('title failed');
    const data = await res.json();
    if (typeof data.title === 'string' && data.title.length > 0) {
      return data.title.slice(0, 60);
    }
  } catch {
    // ignore
  }
  return firstUserMessage.slice(0, 48).replace(/\s+/g, ' ').trim() || 'Untitled';
}

export async function validateApiKey(apiKey: string): Promise<boolean> {
  try {
    const res = await fetch(`${STRAND_API_BASE}/api/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Anthropic-Key': apiKey,
      },
    });
    return res.ok;
  } catch {
    return false;
  }
}
