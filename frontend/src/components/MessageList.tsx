import { useEffect, useRef } from "react";
import type { ChatError } from "@/hooks/useChat";
import type { ChatMessage } from "@/lib/types";
import { EmptyState } from "./EmptyState";
import { MessageBubble } from "./MessageBubble";
import { TypingIndicator } from "./TypingIndicator";

interface MessageListProps {
  messages: ChatMessage[];
  loading: boolean;
  error: ChatError | null;
  onPickExample: (q: string) => void;
  onRetry: () => void;
}

function scrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export function MessageList({ messages, loading, error, onPickExample, onRetry }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null);
  const last = messages[messages.length - 1];
  const beforeLast = messages[messages.length - 2];

  // New answer: show its beginning, with the question above it. Anything else
  // (question, spinner, error): go to the end.
  useEffect(() => {
    const behavior = scrollBehavior();
    if (last?.role === "assistant" && !loading) {
      const target = beforeLast?.role === "user" ? beforeLast : last;
      document.getElementById(`msg-${target.id}`)?.scrollIntoView({ block: "start", behavior });
    } else {
      endRef.current?.scrollIntoView({ block: "end", behavior });
    }
  }, [last?.id, last?.role, beforeLast?.id, beforeLast?.role, loading, error]);

  const showEmpty = messages.length === 0 && !loading && !error;

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-5">
      {showEmpty ? (
        <EmptyState onPick={onPickExample} disabled={loading} />
      ) : (
        <ol
          role="log"
          aria-label="Conversation"
          aria-live="polite"
          className="flex flex-col gap-4"
        >
          {messages.map((m) => (
            <MessageBubble key={m.id} message={m} />
          ))}
          {loading && <TypingIndicator />}
          {error?.kind === "retry" && (
            <li className="flex justify-start">
              <div
                role="alert"
                className="max-w-[95%] rounded-2xl rounded-bl-md border border-red-200 bg-red-50 px-4 py-3 text-red-900 sm:max-w-[90%]"
              >
                <p>{error.message}</p>
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-2 cursor-pointer rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-900 hover:bg-red-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  Try again
                </button>
              </div>
            </li>
          )}
        </ol>
      )}
      <div ref={endRef} />
    </div>
  );
}
