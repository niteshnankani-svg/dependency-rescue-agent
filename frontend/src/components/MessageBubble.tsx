import { useMemo, useState } from "react";
import type { ChatMessage } from "@/lib/types";
import { AnswerDetails } from "./AnswerDetails";
import { AnswerText } from "./AnswerText";
import { SourcesList } from "./SourcesList";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const linkedIds = useMemo(
    () => new Set(message.role === "assistant" ? message.sources.map((s) => s.id) : []),
    [message],
  );

  if (message.role === "user") {
    return (
      <li id={`msg-${message.id}`} className="flex justify-end">
        <p className="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-md bg-accent px-4 py-2.5 text-white">
          {message.content}
        </p>
      </li>
    );
  }

  const onCite = (id: string) => {
    const next = highlighted === id ? null : id;
    setHighlighted(next);
    if (next) {
      // wait for the highlight to render, then bring the source into view
      requestAnimationFrame(() =>
        document.getElementById(`source-${next}`)?.scrollIntoView({ block: "nearest" }),
      );
    }
  };

  return (
    <li id={`msg-${message.id}`} className="flex justify-start">
      <article
        aria-label="Answer"
        className="w-full max-w-[95%] rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3.5 shadow-sm sm:max-w-[90%]"
      >
        {message.startedNew && (
          <p className="mb-2 rounded-lg bg-amber-50 px-3 py-1.5 text-xs text-amber-900">
            The earlier conversation was no longer available, so this answer starts a new
            one.
          </p>
        )}
        <AnswerText
          text={message.content}
          activeId={highlighted}
          linkedIds={linkedIds}
          onCite={onCite}
        />
        <SourcesList
          sources={message.sources}
          cited={message.cited}
          highlightedId={highlighted}
        />
        {message.note && <p className="mt-3 text-xs text-slate-500">{message.note}</p>}
        <AnswerDetails message={message} />
      </article>
    </li>
  );
}
