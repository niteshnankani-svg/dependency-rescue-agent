import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { QUESTION_MAX, QUESTION_MIN } from "@/lib/types";

interface ComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  /** Validation message from the server (422), shown under the box. */
  error: string | null;
}

export function Composer({ value, onChange, onSubmit, disabled, error }: ComposerProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const trimmedLength = value.trim().length;
  const canSend = !disabled && trimmedLength >= QUESTION_MIN && value.length <= QUESTION_MAX;
  const nearLimit = value.length > QUESTION_MAX * 0.9;

  // Grow with content (up to ~6 lines), then scroll.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`;
  }, [value]);

  // Give focus back after an answer arrives (desktop only, so phones keep their keyboard closed).
  const wasDisabled = useRef(disabled);
  useEffect(() => {
    if (wasDisabled.current && !disabled && window.matchMedia("(pointer: fine)").matches) {
      const active = document.activeElement;
      if (!active || active === document.body || active.tagName === "BUTTON") {
        ref.current?.focus();
      }
    }
    wasDisabled.current = disabled;
  }, [disabled]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (canSend) onSubmit();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    // isComposing: don't send while a Hindi/IME candidate is being confirmed
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      if (canSend) onSubmit();
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto w-full max-w-3xl px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <label htmlFor="question" className="sr-only">
        Your question about BNS, BNSS, BSA or the DPDP Act
      </label>
      <div className="flex items-end gap-2 rounded-2xl border border-slate-300 bg-white p-2 focus-within:border-accent focus-within:ring-2 focus-within:ring-accent/30">
        <textarea
          id="question"
          ref={ref}
          rows={1}
          value={value}
          disabled={disabled}
          maxLength={QUESTION_MAX}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={onKeyDown}
          aria-describedby={error ? "question-error" : "question-hint"}
          aria-invalid={error ? true : undefined}
          placeholder="Ask a question about Indian law…"
          className="max-h-42 min-h-11 flex-1 resize-none bg-transparent px-2 py-2.5 text-base leading-6 text-slate-900 outline-none placeholder:text-slate-500 disabled:cursor-not-allowed disabled:text-slate-500"
        />
        <button
          type="submit"
          disabled={!canSend}
          aria-label="Send question"
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-accent text-white transition-colors hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
      <div className="mt-1.5 flex min-h-5 justify-between gap-3 px-1 text-xs text-slate-600">
        {error ? (
          <p id="question-error" role="alert" className="text-red-700">
            {error}
          </p>
        ) : (
          <p id="question-hint" className="hidden sm:block">
            Enter to send · Shift+Enter for a new line
          </p>
        )}
        {nearLimit && (
          <p className="ml-auto tabular-nums">
            {value.length}/{QUESTION_MAX}
          </p>
        )}
      </div>
    </form>
  );
}
