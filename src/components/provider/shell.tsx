"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "cn";
import {
  Bell, Briefcase, CalendarDays, ChartColumn, ChevronDown, Layers, LogOut, MessageCircle,
  Search, Star, User, Wallet, type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import { Logo } from "@/components/shared/brand";
import { DemoMenuItems } from "@/components/shared/demo-menu";
import { Hydrated } from "@/components/shared/hydrated";
import { TabBar, type TabItem } from "@/components/shared/mobile";
import { Avatar } from "@/components/shared/ui";
import { DEMO_PROVIDER_ID } from "@/data/seed";
import { naira } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sessionActions } from "@/store/slices/session";
import { useProviderData } from "./data";

const TABS: TabItem[] = [
  { href: "/provider", label: "Jobs", icon: Briefcase, exact: true, match: ["/provider/jobs", "/provider/requests"] },
  { href: "/provider/services", label: "Services", icon: Layers },
  { href: "/provider/messages", label: "Chat", icon: MessageCircle },
  { href: "/provider/wallet", label: "Wallet", icon: Wallet },
  { href: "/provider/profile", label: "Profile", icon: User, match: ["/provider/reviews"] },
];
const TAB_SCREENS = [/^\/provider$/, /^\/provider\/(jobs|requests|services|messages|wallet|reviews|profile)$/];

const useUnreadChats = () => useAppSelector((s) => s.chat.threads.filter((t) => t.providerId === DEMO_PROVIDER_ID && t.unreadProvider > 0).length);

export function useAvailability() {
  const dispatch = useAppDispatch();
  const { available, areas } = useAppSelector((s) => s.session.provider);
  return {
    available,
    areas,
    caption: available ? `Customers in ${areas.length} ${areas.length === 1 ? "area" : "areas"} can send you requests` : "You won't receive new requests",
    set: (value: boolean) => dispatch(sessionActions.updateProviderSettings({ available: value })),
  };
}

/** Bell menu built from the current demo data. */
export function ProviderNotifications() {
  const { requests } = useProviderData();
  const unread = useUnreadChats();
  const withdrawal = useAppSelector((s) => s.finance.withdrawals.find((w) => w.providerId === DEMO_PROVIDER_ID));
  const items = [
    ...(requests.length ? [{ href: "/provider/requests", text: `${requests.length} job ${requests.length === 1 ? "request is" : "requests are"} waiting for a quote` }] : []),
    ...(unread ? [{ href: "/provider/messages", text: `${unread} unread ${unread === 1 ? "conversation" : "conversations"}` }] : []),
    ...(withdrawal ? [{ href: "/provider/wallet", text: `Withdrawal of ${naira(withdrawal.amount)} is ${withdrawal.status === "pending" ? "awaiting approval" : withdrawal.status}` }] : []),
  ];
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="icon" className="relative border-line" aria-label="Notifications">
          <Bell />
          {(requests.length > 0 || unread > 0) && <span className="absolute top-1.5 right-1.5 size-3 rounded-full border-2 border-white bg-amber" />}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="px-3 text-[13px] font-bold">Notifications</DropdownMenuLabel>
        {items.length === 0 && <p className="px-3 py-2 text-[13px] text-gray">You&apos;re all caught up.</p>}
        {items.map((i) => <DropdownMenuItem key={i.href} asChild><Link href={i.href}>{i.text}</Link></DropdownMenuItem>)}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function Sidebar() {
  const path = usePathname();
  const { requests } = useProviderData();
  const unread = useUnreadChats();
  const availability = useAvailability();
  const links: [string, string, LucideIcon, number?][] = [
    ["/provider", "Dashboard", ChartColumn],
    ["/provider/requests", "Job requests", Briefcase, requests.length],
    ["/provider/jobs", "My jobs", CalendarDays],
    ["/provider/services", "My services", Layers],
    ["/provider/messages", "Messages", MessageCircle, unread],
    ["/provider/wallet", "Earnings & wallet", Wallet],
    ["/provider/reviews", "Reviews", Star],
    ["/provider/profile", "Profile & areas", User],
  ];
  return (
    <aside className="sticky top-0 hidden h-dvh w-[260px] shrink-0 flex-col gap-1 overflow-y-auto border-r border-line bg-white px-4 py-6 lg:flex">
      <Link href="/provider" className="mb-3 flex items-center gap-2 px-2">
        <Logo size={34} />
        <span className="rounded-full bg-navy px-2.5 py-1 text-[11px] leading-3 font-semibold text-white">Provider</span>
      </Link>
      <nav aria-label="Provider">
        <ul className="flex flex-col gap-1">
          {links.map(([href, label, Icon, badge]) => {
            const on = href === "/provider" ? path === href : path.startsWith(href);
            return (
              <li key={href}>
                <Link href={href} aria-current={on ? "page" : undefined} className={cn("flex h-11 items-center gap-3 rounded-[12px] px-3 text-[14px] font-medium", on ? "bg-teal-50 font-semibold text-teal-700" : "text-ink hover:bg-canvas")}>
                  <Icon className="size-[18px]" />
                  <span className="flex-1">{label}</span>
                  {!!badge && <span className="rounded-full bg-amber px-[7px] py-0.5 text-[11px] leading-[14px] font-bold text-navy">{badge}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto rounded-[18px] bg-navy-gradient p-4 text-white">
        <label className="flex cursor-pointer items-center justify-between text-[13px] font-semibold">
          {availability.available ? "Available" : "Away"}
          <Switch checked={availability.available} onCheckedChange={availability.set} />
        </label>
        <p className="mt-2 text-[11px] leading-4 text-white/60">{availability.caption}.</p>
      </div>
    </aside>
  );
}

function Topbar() {
  const router = useRouter();
  const { me } = useProviderData();
  const [query, setQuery] = useState("");
  return (
    <header className="sticky top-0 z-30 hidden h-[76px] shrink-0 items-center gap-4 border-b border-line bg-white px-8 lg:flex">
      <form
        role="search"
        className="flex h-11 w-[380px] items-center gap-2.5 rounded-full bg-canvas px-4 focus-within:shadow-focus"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/provider/jobs?q=${encodeURIComponent(query.trim())}`);
        }}
      >
        <Search className="size-[18px] text-gray" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search jobs and customers" placeholder="Search jobs, customers…" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-subtle" />
      </form>
      <div className="ml-auto flex items-center gap-3">
        <ProviderNotifications />
        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-[48px] items-center gap-2.5 rounded-full border border-line pr-3 pl-1.5 text-left outline-none focus-visible:ring-4 focus-visible:ring-teal/30">
            <Avatar src={me.avatar} alt="" size={34} />
            <span>
              <span className="block text-[13px] leading-[17px] font-semibold">{me.name}</span>
              <span className="block text-[11px] leading-[14px] text-gray">{me.business}</span>
            </span>
            <ChevronDown className="size-4 text-gray" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuItem asChild><Link href="/provider/profile"><User /> Profile & areas</Link></DropdownMenuItem>
            <DropdownMenuItem asChild><Link href="/provider/verification"><Star /> Verification status</Link></DropdownMenuItem>
            <DropdownMenuSeparator />
            <DemoMenuItems current="provider" />
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild><Link href="/"><LogOut /> Exit provider app</Link></DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export function ProviderShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  return (
    <Hydrated>
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar />
          <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col lg:max-w-none">{children}</main>
          {TAB_SCREENS.some((r) => r.test(path)) && <TabBar items={TABS} className="lg:hidden" />}
        </div>
      </div>
    </Hydrated>
  );
}

/** Page heading for the desktop layout, with an optional phone header title. */
export function ProviderPage({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5 px-6 pb-6 lg:max-w-[1244px] lg:px-8 lg:py-7">
      <div className="hidden items-end justify-between gap-4 lg:flex">
        <div>
          <h1 className="text-[26px] leading-[34px] font-extrabold tracking-[-0.52px]">{title}</h1>
          {subtitle && <p className="text-[14px] text-gray">{subtitle}</p>}
        </div>
        {actions && <div className="flex gap-2.5">{actions}</div>}
      </div>
      {children}
    </div>
  );
}
