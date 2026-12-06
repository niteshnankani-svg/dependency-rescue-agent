/** Types matching the Legal RAG v2 back-end API exactly. */

export type SourceReason = "search" | "cross_ref";

export interface Source {
  id: string;
  title: string;
  reason: SourceReason;
}

export type CacheKind = "answer" | "search" | null;

export interface AskRequest {
  /** 3–2000 characters. */
  question: string;
  conversation_id?: string;
}

export interface AskResponse {
  conversation_id: string;
  /** Markdown-like text with citations such as [BNS-318]. */
  answer: string;
  /** e.g. ["BNS-318", "BNSS-173"] */
  cited: string[];
  sources: Source[];
  cache: CacheKind;
  timings_ms: Record<string, number>;
  /** "Legal information, not legal advice." */
  note: string;
}

export interface HealthResponse {
  status: string;
  [extra: string]: unknown;
}

/* ---------- UI-side chat model (not part of the API) ---------- */

export interface UserMessage {
  id: string;
  role: "user";
  content: string;
}

export interface AssistantMessage {
  id: string;
  role: "assistant";
  content: string;
  cited: string[];
  sources: Source[];
  cache: CacheKind;
  timings_ms: Record<string, number>;
  note: string;
  /** True when the earlier conversation was gone (404) and a new one began. */
  startedNew?: boolean;
}

export type ChatMessage = UserMessage | AssistantMessage;

export const QUESTION_MIN = 3;
export const QUESTION_MAX = 2000;
