"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "cn";
import {
  Bell, CalendarDays, ChartColumn, ChevronDown, CreditCard, FileCheck, Flag, Layers, LogOut, Map,
  MapPin, Megaphone, Menu, Search, ShieldCheck, Star, Users, Wallet, type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Logo } from "@/components/shared/brand";
import { DemoMenuItems } from "@/components/shared/demo-menu";
import { Hydrated } from "@/components/shared/hydrated";
import { Avatar } from "@/components/shared/ui";
import { ADMIN } from "@/data/seed";
import { useAppSelector } from "@/store/hooks";
import { useAdminStats } from "./data";

type Badge = "providers" | "withdrawals" | "complaints";
const NAV: { title: string; links: [string, string, LucideIcon, Badge?][] }[] = [
  { title: "Main", links: [["/admin", "Dashboard", ChartColumn], ["/admin/customers", "Customers", Users], ["/admin/providers", "Providers", ShieldCheck, "providers"], ["/admin/services", "Services & categories", Layers], ["/admin/locations", "Locations", Map]] },
  { title: "Operations", links: [["/admin/bookings", "Bookings", CalendarDays], ["/admin/quotations", "Quotations", FileCheck], ["/admin/payments", "Payments", CreditCard], ["/admin/withdrawals", "Withdrawals", Wallet, "withdrawals"], ["/admin/complaints", "Complaints", Flag, "complaints"], ["/admin/reviews", "Reviews", Star]] },
  { title: "Marketing", links: [["/admin/banners", "Promo banners", Megaphone]] },
];

function useBadges(): Record<Badge, number> {
  const stats = useAdminStats();
  return { providers: stats.providers.pending, withdrawals: stats.pendingWithdrawals.count, complaints: stats.openComplaints };
}

function Navigation({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const badges = useBadges();
  return (
    <div className="flex h-full flex-col gap-1 overflow-y-auto bg-navy px-4 py-6 text-white">
      <Link href="/admin" onClick={onNavigate} className="px-2 pb-2"><Logo size={34} tone="navy" /></Link>
      <nav aria-label="Admin" className="flex flex-col gap-1">
        {NAV.map((group) => (
          <div key={group.title}>
            <p className="px-3 pt-4 pb-1.5 text-[11px] font-semibold tracking-[0.88px] text-white/45 uppercase">{group.title}</p>
            <ul className="flex flex-col gap-1">
              {group.links.map(([href, label, Icon, badge]) => {
                const on = path === href;
                return (
                  <li key={href}>
                    <Link href={href} onClick={onNavigate} aria-current={on ? "page" : undefined} className={cn("flex h-[42px] items-center gap-3 rounded-[12px] px-3 text-[14px] outline-none focus-visible:ring-4 focus-visible:ring-teal/40", on ? "bg-teal/20 font-semibold text-white" : "font-medium text-white/70 hover:bg-white/5 hover:text-white")}>
                      <Icon className="size-[18px]" />
                      <span className="flex-1">{label}</span>
                      {badge && badges[badge] > 0 && <span className="rounded-full bg-amber px-[7px] py-0.5 text-[11px] leading-[14px] font-bold text-navy">{badges[badge]}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
      <div className="mt-auto pt-4">
        <div className="flex items-center gap-2.5 rounded-[14px] bg-white/[0.06] p-3">
          <Avatar src={ADMIN.avatar} alt="" size={36} />
          <div className="flex-1">
            <p className="text-[13px] leading-[18px] font-semibold">{ADMIN.name}</p>
            <p className="text-[11px] leading-[14px] text-white/55">{ADMIN.role}</p>
          </div>
          <Button asChild variant="ghost" size="icon-sm" className="text-white/70 hover:bg-white/10 hover:text-white">
            <Link href="/" aria-label="Exit admin dashboard"><LogOut /></Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function Topbar() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [menu, setMenu] = useState(false);
  const states = useAppSelector((s) => s.marketplace.states);
  const badges = useBadges();
  const alerts = [
    { href: "/admin/providers", count: badges.providers, text: "provider verifications pending" },
    { href: "/admin/withdrawals", count: badges.withdrawals, text: "withdrawals to approve" },
    { href: "/admin/complaints", count: badges.complaints, text: "complaints still open" },
  ].filter((a) => a.count > 0);

  return (
    <header className="sticky top-0 z-30 flex h-[72px] shrink-0 items-center gap-3 border-b border-line bg-white px-4 sm:px-6 lg:px-8">
      <Sheet open={menu} onOpenChange={setMenu}>
        <SheetTrigger asChild>
          <Button variant="outline" size="icon" className="border-line lg:hidden" aria-label="Open menu"><Menu /></Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[260px] border-0 bg-navy p-0 [&>button]:text-white">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Admin navigation</SheetDescription>
          <Navigation onNavigate={() => setMenu(false)} />
        </SheetContent>
      </Sheet>
      <form
        role="search"
        className="flex h-11 min-w-0 flex-1 items-center gap-2.5 rounded-full bg-canvas px-4 focus-within:shadow-focus sm:max-w-[380px]"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/admin/search?q=${encodeURIComponent(query.trim())}`);
        }}
      >
        <Search className="size-[18px] shrink-0 text-gray" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search bookings, providers and customers" placeholder="Search bookings, providers, customers…" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-subtle" />
      </form>
      <div className="ml-auto flex items-center gap-3">
        <DropdownMenu>
          <DropdownMenuTrigger className="hidden h-10 items-center gap-1.5 rounded-full border border-line pr-3 pl-3 text-[13px] font-semibold outline-none focus-visible:ring-4 focus-visible:ring-teal/30 sm:flex">
            <MapPin className="size-4 text-teal" />Lagos<ChevronDown className="size-3.5 text-gray" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-52">
            {states.map((s) => (
              <DropdownMenuItem key={s.id} onSelect={() => s.id !== "lagos" && toast.info(`Demo data is only available for Lagos.`)}>
                {s.name}{!s.live && <span className="ml-auto text-[11px] text-subtle">Soon</span>}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="relative border-line" aria-label="Notifications">
              <Bell />
              {alerts.length > 0 && <span className="absolute top-1.5 right-1.5 size-3 rounded-full border-2 border-white bg-amber" />}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-72">
            <DropdownMenuLabel className="px-3 text-[13px] font-bold">Needs attention</DropdownMenuLabel>
            {!alerts.length && <p className="px-3 py-2 text-[13px] text-gray">Nothing is waiting.</p>}
            {alerts.map((a) => <DropdownMenuItem key={a.href} asChild><Link href={a.href}>{a.count} {a.text}</Link></DropdownMenuItem>)}
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-4 focus-visible:ring-teal/30 lg:hidden" aria-label="Account menu">
            <Avatar src={ADMIN.avatar} alt="" size={40} />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DemoMenuItems current="admin" />
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger asChild><Button variant="ghost" size="sm" className="hidden text-gray lg:inline-flex">Demo<ChevronDown /></Button></DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DemoMenuItems current="admin" />
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link href="/"><LogOut /> Exit admin</Link></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <Hydrated>
      <div className="flex min-h-dvh bg-canvas">
        <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 lg:block"><Navigation /></aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="w-full max-w-[1440px] flex-1">{children}</main>
        </div>
      </div>
    </Hydrated>
  );
}
