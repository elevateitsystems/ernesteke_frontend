"use client";

/** Chrome for the phone-sized layouts. The device status bar in the mockups is not part of the app. */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "cn";
import { ArrowLeft, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

export function BackButton({ fallback = "/", className }: { fallback?: string; className?: string }) {
  const router = useRouter();
  return (
    <Button
      variant="outline"
      size="icon"
      className={cn("border-line", className)}
      aria-label="Go back"
      onClick={() => (window.history.length > 1 ? router.back() : router.push(fallback))}
    >
      <ArrowLeft />
    </Button>
  );
}

export function PageHeader({
  title,
  back,
  right,
  className,
}: {
  title: string;
  back?: string | false;
  right?: React.ReactNode;
  className?: string;
}) {
  return (
    <header className={cn("grid grid-cols-[minmax(40px,auto)_minmax(0,1fr)_minmax(40px,auto)] items-center gap-2 px-6 pt-3 pb-2", className)}>
      <div>{back !== false && <BackButton fallback={back} />}</div>
      <h1 className="truncate text-center text-[17px] leading-6 font-bold">{title}</h1>
      <div className="flex justify-end">{right}</div>
    </header>
  );
}

/** Action sheet pinned to the bottom of a phone screen. */
export function BottomBar({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("sticky bottom-0 z-30 mt-auto rounded-t-[28px] bg-white px-6 pt-4 pb-safe shadow-bar", className)}>
      {children}
    </div>
  );
}

export interface TabItem {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Extra path prefixes that keep this tab highlighted. */
  match?: string[];
  exact?: boolean;
}

export function TabBar({ items, className }: { items: TabItem[]; className?: string }) {
  const path = usePathname();
  return (
    <nav aria-label="Main" className={cn("sticky bottom-0 z-30 mt-auto rounded-t-[28px] bg-white px-2 pt-2.5 pb-safe shadow-bar sm:px-6", className)}>
      <ul className="mx-auto flex max-w-xl justify-between">
        {items.map(({ href, label, icon: Icon, match = [], exact }) => {
          const active = (exact ? path === href : path === href || path.startsWith(`${href}/`)) || match.some((m) => path.startsWith(m));
          return (
            <li key={href} className="flex min-w-0 flex-1 justify-center">
              <Link href={href} aria-current={active ? "page" : undefined} className="group flex w-full max-w-[68px] flex-col items-center gap-1 rounded-xl outline-none focus-visible:ring-4 focus-visible:ring-teal/30">
                <span className={cn("flex h-8 w-[52px] items-center justify-center rounded-full", active ? "bg-teal-50 text-teal" : "text-gray group-hover:bg-surface")}>
                  <Icon className="size-[22px]" />
                </span>
                <span className={cn("text-[11px] leading-[14px] font-semibold", active ? "text-teal" : "text-gray")}>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
