"use client";

import { useCallback, useState } from "react";
import { useChat } from "@/hooks/useChat";
import { useHealth } from "@/hooks/useHealth";
import { Composer } from "./Composer";
import { HealthDot } from "./HealthDot";
import { MessageList } from "./MessageList";

export function ChatPage() {
  const { messages, loading, error, hydrated, send, retry, reset, dismissError } = useChat();
  const health = useHealth();
  const [draft, setDraft] = useState("");

  const ask = useCallback(
    async (question: string) => {
      setDraft("");
      const result = await send(question);
      if (result === "invalid") setDraft(question); // let the user fix it
    },
    [send],
  );

  const onNewConversation = () => {
    reset();
    setDraft("");
  };

  const onChange = (value: string) => {
    if (error?.kind === "invalid") dismissError();
    setDraft(value);
  };

  return (
    <div className="flex h-dvh flex-col bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-3xl items-center gap-3 px-4 py-3">
          <h1 className="min-w-0 flex-1 text-[15px] leading-snug font-semibold text-accent sm:text-lg">
            Legal RAG — Indian Criminal Law &amp; Data Protection
          </h1>
          <HealthDot state={health} />
          <button
            type="button"
            onClick={onNewConversation}
            disabled={messages.length === 0 && !loading && !error}
            className="shrink-0 cursor-pointer rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="sm:hidden">New</span>
            <span className="hidden sm:inline">New conversation</span>
            <span className="sr-only sm:hidden"> conversation</span>
          </button>
        </div>
      </header>

      <main className="min-h-0 flex-1 overflow-y-auto overscroll-contain" aria-busy={loading}>
        {hydrated && (
          <MessageList
            messages={messages}
            loading={loading}
            error={error}
            onPickExample={ask}
            onRetry={retry}
          />
        )}
      </main>

      <div className="border-t border-slate-200 bg-white">
        <Composer
          value={draft}
          onChange={onChange}
          onSubmit={() => ask(draft)}
          disabled={loading}
          error={error?.kind === "invalid" ? error.message : null}
        />
      </div>
    </div>
  );
}
