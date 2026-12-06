import { isAskResponse, isRecord } from "./guards.ts";
import type { AskRequest, AskResponse, HealthResponse } from "./types.ts";

const DEFAULT_API_URL = "http://localhost:8000";

/** Base URL without a trailing slash. Inlined at build time by Next.js. */
export const API_URL: string = (
  process.env.NEXT_PUBLIC_API_URL?.trim() || DEFAULT_API_URL
).replace(/\/+$/, "");

const ASK_TIMEOUT_MS = 60_000;
const HEALTH_TIMEOUT_MS = 5_000;

export type ApiErrorKind =
  | "validation" // 422 – question too short / too long
  | "not_found" // 404 – conversation not found
  | "rate_limited" // 429
  | "server" // 5xx or malformed response
  | "network" // offline, CORS, timeout
  | "aborted"; // cancelled by the caller

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status?: number;

  constructor(kind: ApiErrorKind, message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
  }
}

const MSG = {
  network: "Can't reach the server. Check your connection and try again.",
  server: "Something went wrong on our side. Please try again in a moment.",
  rateLimited: "Too many requests. Please wait a moment and try again.",
  invalid: "Please enter a question between 3 and 2000 characters.",
  other: "The server couldn't process that request. Please try again.",
} as const;

/** Pull a human-readable message out of a FastAPI-style error body. */
export function extractDetail(body: unknown): string | null {
  if (!isRecord(body)) return null;
  const detail = body.detail ?? body.message ?? body.error;
  if (typeof detail === "string" && detail.trim()) return detail.trim();
  if (Array.isArray(detail)) {
    const parts = detail
      .map((d) => (isRecord(d) && typeof d.msg === "string" ? d.msg : null))
      .filter((m): m is string => m !== null);
    if (parts.length > 0) return parts.join(" ");
  }
  return null;
}

async function readJson(res: Response): Promise<unknown> {
  try {
    return await res.json();
  } catch {
    return null;
  }
}

/** fetch() with a timeout that also honours a caller-supplied signal. */
async function request(
  path: string,
  init: RequestInit,
  timeoutMs: number,
  signal?: AbortSignal,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => {
    controller.abort();
  }, timeoutMs);
  const onAbort = () => controller.abort();
  if (signal?.aborted) controller.abort();
  signal?.addEventListener("abort", onAbort, { once: true });

  try {
    return await fetch(`${API_URL}${path}`, { ...init, signal: controller.signal });
  } catch {
    if (signal?.aborted) throw new ApiError("aborted", "Request cancelled.");
    throw new ApiError("network", MSG.network);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", onAbort);
  }
}

export async function askQuestion(
  question: string,
  conversationId?: string | null,
  signal?: AbortSignal,
): Promise<AskResponse> {
  const payload: AskRequest = conversationId
    ? { question, conversation_id: conversationId }
    : { question };

  const res = await request(
    "/ask",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
    },
    ASK_TIMEOUT_MS,
    signal,
  );

  if (res.ok) {
    const body = await readJson(res);
    if (!isAskResponse(body)) throw new ApiError("server", MSG.server, res.status);
    return body;
  }

  const body = await readJson(res);
  if (res.status === 422) {
    throw new ApiError("validation", extractDetail(body) ?? MSG.invalid, 422);
  }
  if (res.status === 404) {
    throw new ApiError("not_found", "Conversation not found.", 404);
  }
  if (res.status === 429) {
    throw new ApiError("rate_limited", MSG.rateLimited, 429);
  }
  if (res.status >= 500) {
    throw new ApiError("server", MSG.server, res.status);
  }
  throw new ApiError("server", MSG.other, res.status);
}

export async function getHealth(signal?: AbortSignal): Promise<HealthResponse> {
  const res = await request("/health", { cache: "no-store" }, HEALTH_TIMEOUT_MS, signal);
  const body = await readJson(res);
  if (!res.ok || !isRecord(body) || typeof body.status !== "string") {
    throw new ApiError("server", MSG.server, res.status);
  }
  return { ...body, status: body.status };
}
