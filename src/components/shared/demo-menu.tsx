"use client";

/** Demo-only controls for moving between the three experiences. Not part of the Figma design. */
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Briefcase, ChartColumn, RefreshCw, User, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { DropdownMenuItem, DropdownMenuLabel } from "@/components/ui/dropdown-menu";
import { resetDemo } from "@/store";
import { useAppDispatch } from "@/store/hooks";

export type Experience = "customer" | "provider" | "admin";

export const EXPERIENCES: { id: Experience; href: string; label: string; detail: string; icon: LucideIcon }[] = [
  { id: "customer", href: "/", label: "Customer app", detail: "Book and pay as Ada", icon: User },
  { id: "provider", href: "/provider", label: "Provider app", detail: "Quote jobs as Emeka", icon: Briefcase },
  { id: "admin", href: "/admin", label: "Admin dashboard", detail: "Run the platform as Ernest", icon: ChartColumn },
];

export function useResetDemo() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  return () => {
    dispatch(resetDemo());
    toast.success("Demo data has been reset.");
    router.push("/");
  };
}

export function DemoMenuItems({ current }: { current: Experience }) {
  const reset = useResetDemo();
  return (
    <>
      <DropdownMenuLabel className="px-3 text-[11px] font-semibold tracking-wider text-subtle uppercase">Demo</DropdownMenuLabel>
      {EXPERIENCES.filter((e) => e.id !== current).map(({ id, href, label, icon: Icon }) => (
        <DropdownMenuItem key={id} asChild>
          <Link href={href}><Icon /> {label}</Link>
        </DropdownMenuItem>
      ))}
      <DropdownMenuItem onSelect={reset}><RefreshCw /> Reset demo data</DropdownMenuItem>
    </>
  );
}
