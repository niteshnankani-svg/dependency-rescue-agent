import type {
  AskResponse,
  AssistantMessage,
  CacheKind,
  ChatMessage,
  Source,
  UserMessage,
} from "./types.ts";

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((v) => typeof v === "string");
}

function isSource(value: unknown): value is Source {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    (value.reason === "search" || value.reason === "cross_ref")
  );
}

function isCache(value: unknown): value is CacheKind {
  return value === null || value === "answer" || value === "search";
}

function isTimings(value: unknown): value is Record<string, number> {
  return (
    isRecord(value) &&
    Object.values(value).every((v) => typeof v === "number" && Number.isFinite(v))
  );
}

export function isAskResponse(value: unknown): value is AskResponse {
  return (
    isRecord(value) &&
    typeof value.conversation_id === "string" &&
    typeof value.answer === "string" &&
    isStringArray(value.cited) &&
    Array.isArray(value.sources) &&
    value.sources.every(isSource) &&
    isCache(value.cache) &&
    isTimings(value.timings_ms) &&
    typeof value.note === "string"
  );
}

function isUserMessage(value: unknown): value is UserMessage {
  return (
    isRecord(value) &&
    value.role === "user" &&
    typeof value.id === "string" &&
    typeof value.content === "string"
  );
}

function isAssistantMessage(value: unknown): value is AssistantMessage {
  return (
    isRecord(value) &&
    value.role === "assistant" &&
    typeof value.id === "string" &&
    typeof value.content === "string" &&
    isStringArray(value.cited) &&
    Array.isArray(value.sources) &&
    value.sources.every(isSource) &&
    isCache(value.cache) &&
    isTimings(value.timings_ms) &&
    typeof value.note === "string" &&
    (value.startedNew === undefined || typeof value.startedNew === "boolean")
  );
}

export function isChatMessage(value: unknown): value is ChatMessage {
  return isUserMessage(value) || isAssistantMessage(value);
}
