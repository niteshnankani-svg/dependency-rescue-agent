import { isChatMessage, isRecord } from "./guards.ts";
import type { ChatMessage } from "./types.ts";

const KEY = "legal-rag-v2:chat:1";
const MAX_MESSAGES = 100;

export interface StoredChat {
  conversationId: string | null;
  messages: ChatMessage[];
}

export function parseStoredChat(raw: string | null): StoredChat | null {
  if (!raw) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!isRecord(data) || !Array.isArray(data.messages)) return null;
    const conversationId =
      typeof data.conversationId === "string" ? data.conversationId : null;
    return { conversationId, messages: data.messages.filter(isChatMessage) };
  } catch {
    return null;
  }
}

export function loadChat(): StoredChat | null {
  try {
    return parseStoredChat(window.localStorage.getItem(KEY));
  } catch {
    return null; // storage blocked (private mode, etc.)
  }
}

export function saveChat(chat: StoredChat): void {
  try {
    const trimmed: StoredChat = { ...chat, messages: chat.messages.slice(-MAX_MESSAGES) };
    window.localStorage.setItem(KEY, JSON.stringify(trimmed));
  } catch {
    /* quota exceeded or storage blocked: the chat still works in memory */
  }
}

export function clearChat(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}
