"use client";

import { useSyncExternalStore } from "react";
import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Card, IconTile, type Tone } from "@/components/shared/ui";

export function AdminPage({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 p-4 sm:p-6 lg:px-8 lg:py-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[24px] leading-8 font-extrabold tracking-[-0.52px] lg:text-[26px] lg:leading-[34px]">{title}</h1>
          <p className="text-[14px] text-gray">{subtitle}</p>
        </div>
        {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
      </div>
      {children}
    </div>
  );
}

export function StatCard({ label, value, detail, highlight, icon, tone }: { label: string; value: React.ReactNode; detail: string; highlight?: string; icon: LucideIcon; tone: Tone }) {
  return (
    <Card className="p-4 lg:p-5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[12px] text-gray">{label}</p>
        <IconTile icon={icon} tone={tone} className="size-8 rounded-[10px]" />
      </div>
      <p className="mt-1 text-[24px] leading-8 font-extrabold tracking-[-0.4px]">{value}</p>
      <p className="text-[11px] text-gray">{highlight && <span className="font-bold text-teal-700">{highlight} </span>}{detail}</p>
    </Card>
  );
}

/** Table that scrolls sideways instead of squashing on narrow screens. */
export function Table({ headings, minWidth = 640, label, children }: { headings: string[]; minWidth?: number; label: string; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={label}>
      <table className="w-full text-left text-[13px]" style={{ minWidth }}>
        <thead>
          <tr className="bg-offwhite text-[11px] tracking-[0.66px] text-gray uppercase">
            {headings.map((h) => <th key={h} scope="col" className="px-2.5 py-2.5 font-semibold whitespace-nowrap first:rounded-l-[10px] last:rounded-r-[10px]">{h}</th>)}
          </tr>
        </thead>
        <tbody className="[&>tr]:border-b [&>tr]:border-surface [&>tr>td]:px-2.5 [&>tr>td]:py-3">{children}</tbody>
      </table>
    </div>
  );
}

export function EmptyRow({ columns, children }: { columns: number; children: React.ReactNode }) {
  return <tr><td colSpan={columns} className="text-center text-gray">{children}</td></tr>;
}

/** Props that make a table row selectable with a mouse or keyboard. */
export const rowButton = (selected: boolean, onSelect: () => void) => ({
  onClick: (e: React.MouseEvent) => {
    if (!(e.target as HTMLElement).closest("button, a")) onSelect();
  },
  className: cn("cursor-pointer", selected ? "bg-teal-50/70" : "hover:bg-offwhite"),
});

const WIDE = "(min-width: 1280px)";
const subscribe = (onChange: () => void) => {
  const query = window.matchMedia(WIDE);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
export const useWide = () => useSyncExternalStore(subscribe, () => window.matchMedia(WIDE).matches, () => true);

/**
 * Detail panel: a column beside the list on wide screens, a dialog elsewhere.
 * `open` only matters for the dialog, so a wide screen can show a default selection.
 */
export function DetailPanel({ open, onClose, label, className, children }: { open: boolean; onClose: () => void; label: string; className?: string; children: React.ReactNode }) {
  const wide = useWide();
  if (wide) return <Card className={cn("flex w-[360px] shrink-0 flex-col gap-3.5 self-start p-5", className)} role="complementary" aria-label={label}>{children}</Card>;
  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="gap-3.5">
        <DialogTitle className="sr-only">{label}</DialogTitle>
        <DialogDescription className="sr-only">{label}</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
