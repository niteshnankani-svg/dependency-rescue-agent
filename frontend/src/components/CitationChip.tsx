interface CitationChipProps {
  id: string;
  active: boolean;
  /** False when the cited id is not in the answer's sources list. */
  linked: boolean;
  onSelect: (id: string) => void;
}

const base =
  "mx-0.5 inline-flex items-center rounded-full border px-2 py-0.5 align-baseline text-[13px] font-medium leading-5 whitespace-nowrap";

export function CitationChip({ id, active, linked, onSelect }: CitationChipProps) {
  if (!linked) {
    return <span className={`${base} border-slate-300 bg-slate-50 text-slate-700`}>{id}</span>;
  }
  return (
    <button
      type="button"
      onClick={() => onSelect(id)}
      aria-pressed={active}
      aria-label={`Show source ${id}`}
      className={`${base} cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        active
          ? "border-accent bg-accent text-white"
          : "border-accent-line bg-accent-soft text-accent hover:border-accent"
      }`}
    >
      {id}
    </button>
  );
}
