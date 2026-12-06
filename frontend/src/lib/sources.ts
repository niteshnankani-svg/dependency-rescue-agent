import type { Source } from "./types.ts";

/** Cited sources first (in the order of `cited`), then the rest as returned. */
export function orderSources(sources: Source[], cited: string[]): Source[] {
  const rank = new Map<string, number>();
  cited.forEach((id, i) => {
    if (!rank.has(id)) rank.set(id, i);
  });
  const seen = new Set<string>();
  const unique = sources.filter((s) => (seen.has(s.id) ? false : (seen.add(s.id), true)));
  const citedFirst = unique
    .filter((s) => rank.has(s.id))
    .sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0));
  const others = unique.filter((s) => !rank.has(s.id));
  return [...citedFirst, ...others];
}
