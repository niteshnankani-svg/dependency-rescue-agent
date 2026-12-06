import { orderSources } from "@/lib/sources";
import type { Source } from "@/lib/types";

interface SourcesListProps {
  sources: Source[];
  cited: string[];
  highlightedId: string | null;
}

export function SourcesList({ sources, cited, highlightedId }: SourcesListProps) {
  if (sources.length === 0) return null;
  const ordered = orderSources(sources, cited);
  const citedSet = new Set(cited);

  return (
    <section aria-label="Sources" className="mt-4 border-t border-slate-200 pt-3">
      <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-600 uppercase">
        Sources
      </h3>
      <ul className="space-y-1.5">
        {ordered.map((s) => {
          const active = s.id === highlightedId;
          return (
            <li
              key={s.id}
              id={`source-${s.id}`}
              aria-current={active ? "true" : undefined}
              className={`flex flex-wrap items-baseline gap-x-2 gap-y-0.5 rounded-lg border px-3 py-2 text-sm transition-colors ${
                active
                  ? "border-accent bg-accent-soft ring-2 ring-accent/30"
                  : citedSet.has(s.id)
                    ? "border-accent-line bg-white"
                    : "border-slate-200 bg-white"
              }`}
            >
              <span className="font-semibold text-accent">{s.id}</span>
              <span className="min-w-0 flex-1 text-slate-800">{s.title}</span>
              {s.reason === "cross_ref" && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                  referred to
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
