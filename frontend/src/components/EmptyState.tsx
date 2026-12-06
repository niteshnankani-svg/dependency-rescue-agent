const EXAMPLES = [
  "What is the punishment for cheating?",
  "Police refused to register my FIR. What can I do?",
  "Kya FIR WhatsApp se ho sakti hai?",
  "Can an app keep my data after I delete my account?",
] as const;

export function EmptyState({ onPick, disabled }: { onPick: (q: string) => void; disabled: boolean }) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col items-center px-1 pt-8 pb-4 text-center sm:pt-16">
      <h2 className="text-2xl font-semibold text-slate-900">Ask about Indian law</h2>
      <p className="mt-2 max-w-md text-slate-600">
        BNS, BNSS, BSA and the DPDP Act 2023. Ask in English, Hindi or Hinglish.
      </p>
      <ul className="mt-8 grid w-full gap-3 text-left sm:grid-cols-2">
        {EXAMPLES.map((q) => (
          <li key={q}>
            <button
              type="button"
              disabled={disabled}
              onClick={() => onPick(q)}
              className="h-full min-h-14 w-full cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-3 text-left text-slate-800 shadow-sm transition-colors hover:border-accent hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-60"
            >
              {q}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
