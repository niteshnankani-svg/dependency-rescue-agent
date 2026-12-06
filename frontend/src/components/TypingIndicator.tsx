import { useEffect, useState } from "react";

const STAGES: { afterMs: number; text: string }[] = [
  { afterMs: 0, text: "Searching the law…" },
  { afterMs: 5_000, text: "Reading the relevant sections…" },
  { afterMs: 12_000, text: "Still working — thank you for your patience…" },
];

export function TypingIndicator() {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => setElapsed(Date.now() - start), 1000);
    return () => clearInterval(timer);
  }, []);

  const stage = [...STAGES].reverse().find((s) => elapsed >= s.afterMs) ?? STAGES[0];

  return (
    <li className="flex justify-start" id="typing-indicator">
      <div
        role="status"
        className="flex items-center gap-3 rounded-2xl rounded-bl-md border border-slate-200 bg-white px-4 py-3 text-slate-600 shadow-sm"
      >
        <span aria-hidden="true" className="flex gap-1">
          <span className="typing-dot" />
          <span className="typing-dot [animation-delay:150ms]" />
          <span className="typing-dot [animation-delay:300ms]" />
        </span>
        <span>{stage?.text}</span>
      </div>
    </li>
  );
}
