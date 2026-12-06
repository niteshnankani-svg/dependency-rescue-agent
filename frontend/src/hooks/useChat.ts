"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, askQuestion } from "@/lib/api";
import { makeId } from "@/lib/id";
import { clearChat, loadChat, saveChat } from "@/lib/storage";
import type { AskResponse, AssistantMessage, ChatMessage } from "@/lib/types";

export interface ChatError {
  message: string;
  /** "retry": network/server problem, the question can be re-sent as is. */
  kind: "retry" | "invalid";
  question: string;
}

/** "ok" – answered; "invalid" – rejected (422), user should edit; "failed" – retryable. */
export type SendResult = "ok" | "invalid" | "failed" | "ignored";

function toAssistantMessage(res: AskResponse, startedNew: boolean): AssistantMessage {
  return {
    id: makeId(),
    role: "assistant",
    content: res.answer,
    cited: res.cited,
    sources: res.sources,
    cache: res.cache,
    timings_ms: res.timings_ms,
    note: res.note,
    ...(startedNew ? { startedNew: true } : {}),
  };
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<ChatError | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const convRef = useRef<string | null>(null);
  const loadingRef = useRef(false);

  // Restore the chat after mount (localStorage is not available during SSR).
  useEffect(() => {
    const stored = loadChat();
    if (stored) {
      setMessages(stored.messages);
      setConversationId(stored.conversationId);
      convRef.current = stored.conversationId;
    }
    setHydrated(true);
  }, []);

  // Persist on every change, but only after the initial restore.
  useEffect(() => {
    if (hydrated) saveChat({ conversationId, messages });
  }, [hydrated, conversationId, messages]);

  const run = useCallback(async (question: string): Promise<SendResult> => {
    const controller = new AbortController();
    abortRef.current = controller;
    loadingRef.current = true;
    setLoading(true);
    setError(null);

    try {
      let startedNew = false;
      let res: AskResponse;
      try {
        res = await askQuestion(question, convRef.current, controller.signal);
      } catch (err) {
        // Unknown conversation: begin a new one and resend the same question.
        if (err instanceof ApiError && err.kind === "not_found" && convRef.current) {
          convRef.current = null;
          setConversationId(null);
          startedNew = true;
          res = await askQuestion(question, null, controller.signal);
        } else {
          throw err;
        }
      }
      if (controller.signal.aborted) return "ignored";
      convRef.current = res.conversation_id;
      setConversationId(res.conversation_id);
      setMessages((prev) => [...prev, toAssistantMessage(res, startedNew)]);
      return "ok";
    } catch (err) {
      if (controller.signal.aborted) return "ignored";
      const apiErr = err instanceof ApiError ? err : null;
      if (apiErr?.kind === "validation") {
        setError({ kind: "invalid", message: apiErr.message, question });
        return "invalid";
      }
      setError({
        kind: "retry",
        message:
          apiErr?.message ?? "Something went wrong. Please try again in a moment.",
        question,
      });
      return "failed";
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }, []);

  const send = useCallback(
    async (raw: string): Promise<SendResult> => {
      const question = raw.trim();
      if (!question || loadingRef.current) return "ignored";
      const userMessage: ChatMessage = { id: makeId(), role: "user", content: question };
      setMessages((prev) => [...prev, userMessage]);
      const result = await run(question);
      if (result === "invalid") {
        // The server refused the question: take it back out of the transcript.
        setMessages((prev) => prev.filter((m) => m.id !== userMessage.id));
      }
      return result;
    },
    [run],
  );

  /** Re-send the question of the last failed request without duplicating it. */
  const retry = useCallback(async (): Promise<SendResult> => {
    if (!error || error.kind !== "retry" || loadingRef.current) return "ignored";
    return run(error.question);
  }, [error, run]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    loadingRef.current = false;
    convRef.current = null;
    setLoading(false);
    setError(null);
    setMessages([]);
    setConversationId(null);
    clearChat();
  }, []);

  const dismissError = useCallback(() => setError(null), []);

  return { messages, conversationId, loading, error, hydrated, send, retry, reset, dismissError };
}
