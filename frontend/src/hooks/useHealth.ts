"use client";

import { useEffect, useState } from "react";
import { getHealth } from "@/lib/api";

export type HealthState = "checking" | "online" | "offline";

const POLL_MS = 30_000;

export function useHealth(): HealthState {
  const [state, setState] = useState<HealthState>("checking");

  useEffect(() => {
    let cancelled = false;
    let controller: AbortController | null = null;

    const check = async () => {
      controller?.abort();
      controller = new AbortController();
      try {
        const h = await getHealth(controller.signal);
        if (!cancelled) setState(h.status === "ok" ? "online" : "offline");
      } catch {
        if (!cancelled && !controller.signal.aborted) setState("offline");
      }
    };

    void check();
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") void check();
    }, POLL_MS);
    const onVisible = () => {
      if (document.visibilityState === "visible") void check();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      cancelled = true;
      controller?.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return state;
}
