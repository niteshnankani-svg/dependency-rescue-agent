import type { HealthState } from "@/hooks/useHealth";

const LABEL: Record<HealthState, string> = {
  checking: "Checking…",
  online: "Online",
  offline: "Offline",
};

const DOT: Record<HealthState, string> = {
  checking: "bg-slate-400",
  online: "bg-emerald-600",
  offline: "bg-red-600",
};

export function HealthDot({ state }: { state: HealthState }) {
  return (
    <span
      role="status"
      aria-label={`Server status: ${LABEL[state]}`}
      className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600"
    >
      <span aria-hidden="true" className={`size-2.5 rounded-full ${DOT[state]}`} />
      <span className="hidden min-[400px]:inline">{LABEL[state]}</span>
    </span>
  );
}
