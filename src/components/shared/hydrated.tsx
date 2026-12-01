"use client";

import { useHydrated } from "@/store/provider";
import { LogoMark } from "./brand";

/** Waits for saved demo data so screens never flash stale values or "not found". */
export function Hydrated({ children }: { children: React.ReactNode }) {
  if (useHydrated()) return children;
  return (
    <div className="flex min-h-dvh flex-1 items-center justify-center" role="status">
      <LogoMark size={48} className="animate-pulse" />
      <span className="sr-only">Loading</span>
    </div>
  );
}
