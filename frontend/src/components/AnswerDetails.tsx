import { useId, useState } from "react";
import type { AssistantMessage } from "@/lib/types";

export function AnswerDetails({ message }: { message: AssistantMessage }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const entries = Object.entries(message.timings_ms);

  return (
    <div className="mt-1">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls={panelId}
        className="rounded text-xs font-medium text-slate-500 underline-offset-2 hover:text-accent hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        {open ? "Hide details" : "Details"}
      </button>
      <div id={panelId} hidden={!open} className="mt-2 text-xs text-slate-600">
        <p>
          Cache: <span className="font-medium">{message.cache ?? "none"}</span>
        </p>
        {entries.length > 0 && (
          <dl className="mt-1 grid max-w-xs grid-cols-[1fr_auto] gap-x-4 gap-y-0.5 tabular-nums">
            {entries.map(([step, ms]) => (
              <div key={step} className="contents">
                <dt>{step}</dt>
                <dd className="text-right">{Math.round(ms)} ms</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
}
