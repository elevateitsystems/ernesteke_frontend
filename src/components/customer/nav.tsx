"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { cn } from "cn";
import { ArrowRight, Bell, CalendarDays, ChevronDown, House, LogOut, MapPin, MessageCircle, Search, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Logo } from "@/components/shared/brand";
import { DemoMenuItems } from "@/components/shared/demo-menu";
import type { TabItem } from "@/components/shared/mobile";
import { Avatar } from "@/components/shared/ui";
import { firstName } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sessionActions } from "@/store/slices/session";
import { LocationDialog } from "./location-picker";

export const CUSTOMER_TABS: TabItem[] = [
  { href: "/", label: "Home", icon: House, exact: true, match: ["/services", "/notifications"] },
  { href: "/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/messages", label: "Chat", icon: MessageCircle },
  { href: "/profile", label: "Profile", icon: User },
];

export function useStateName() {
  return useAppSelector((s) => s.marketplace.states.find((x) => x.id === s.session.stateId)?.name ?? "Lagos");
}

export function LocationButton({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const stateName = useStateName();
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={cn("flex h-10 shrink-0 items-center gap-1.5 rounded-full border border-line bg-white pr-3 pl-2.5 text-[13px] font-semibold outline-none hover:border-teal-200 focus-visible:ring-4 focus-visible:ring-teal/30", className)}
        aria-label={`Location: ${stateName}. Change location`}
      >
        <span className="flex size-6 items-center justify-center rounded-full bg-teal-50 text-teal">
          <MapPin className="size-3.5" />
        </span>
        {stateName}
        <ChevronDown className="size-4 text-gray" />
      </button>
      <LocationDialog open={open} onOpenChange={setOpen} />
    </>
  );
}

export function NotificationButton({ className }: { className?: string }) {
  const unread = useAppSelector((s) => s.support.notifications.filter((n) => n.unread).length);
  return (
    <Button asChild variant="outline" size="icon" className={cn("relative border-line", className)}>
      <Link href="/notifications" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}>
        <Bell />
        {unread > 0 && <span className="absolute top-1.5 right-1.5 size-3 rounded-full border-2 border-white bg-amber" />}
      </Link>
    </Button>
  );
}

const LINKS = [
  { href: "/services", label: "Services" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/provider/register", label: "Become a provider", wide: true },
];

/** Desktop header. Phones use per-screen headers and the bottom tab bar instead. */
export function TopNav() {
  const router = useRouter();
  const path = usePathname();
  const dispatch = useAppDispatch();
  const [query, setQuery] = useState("");
  const { isAuthenticated, name } = useAppSelector((s) => s.session);
  const unreadChats = useAppSelector((s) => s.chat.threads.some((t) => t.customerId === "ada" && t.unreadCustomer > 0));

  return (
    <header className="sticky top-0 z-40 hidden border-b border-line bg-white lg:block">
      <div className="mx-auto flex h-[76px] max-w-[1248px] items-center gap-4 px-6">
        <Link href="/" className="rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-teal/30">
          <Logo size={35} />
        </Link>
        <LocationButton />
        <form
          role="search"
          className="flex h-[46px] max-w-[340px] min-w-0 flex-1 items-center gap-2.5 rounded-full bg-canvas pr-1.5 pl-4 focus-within:shadow-focus"
          onSubmit={(e) => {
            e.preventDefault();
            router.push(query.trim() ? `/services?q=${encodeURIComponent(query.trim())}` : "/services");
          }}
        >
          <Search className="size-[18px] shrink-0 text-gray" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search services" placeholder="Search cleaning, plumbing, AC repair…" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-subtle" />
          <Button type="submit" variant="flat" size="icon-sm" className="size-[34px]" aria-label="Search">
            <ArrowRight />
          </Button>
        </form>
        <nav aria-label="Site" className="ml-auto flex items-center gap-7">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className={cn("text-[14px] font-semibold whitespace-nowrap hover:text-teal", l.wide && "hidden xl:block", path.startsWith(l.href) ? "text-teal" : "text-navy")}>
              {l.label}
            </Link>
          ))}
        </nav>
        {isAuthenticated ? (
          <div className="flex items-center gap-3">
            <NotificationButton />
            <Button asChild variant="outline" size="icon" className="relative border-line">
              <Link href="/messages" aria-label="Messages">
                <MessageCircle />
                {unreadChats && <span className="absolute top-1.5 right-1.5 size-3 rounded-full border-2 border-white bg-teal" />}
              </Link>
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger className="flex h-[46px] items-center gap-2 rounded-full border border-line pr-3 pl-1.5 text-[13px] font-semibold outline-none focus-visible:ring-4 focus-visible:ring-teal/30">
                <Avatar src="/images/cust_ada.jpg" alt="" size={32} />
                {firstName(name)}
                <ChevronDown className="size-4 text-gray" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuItem asChild><Link href="/profile"><User /> Account</Link></DropdownMenuItem>
                <DropdownMenuItem asChild><Link href="/bookings"><CalendarDays /> My bookings</Link></DropdownMenuItem>
                <DropdownMenuSeparator />
                <DemoMenuItems current="customer" />
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onSelect={() => {
                    dispatch(sessionActions.signOut());
                    router.push("/");
                  }}
                >
                  <LogOut /> Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <Button asChild variant="outline" size="lg"><Link href="/login">Log in</Link></Button>
            <Button asChild variant="flat" size="lg"><Link href="/onboarding">Get started</Link></Button>
          </div>
        )}
      </div>
    </header>
  );
}

const FOOTER = [
  { title: "Customers", links: [["Browse services", "/services"], ["How it works", "/how-it-works"], ["Pay after the job", "/info/pay-after-the-job"], ["Help centre", "/info/help"]] },
  { title: "Providers", links: [["Become a provider", "/provider/register"], ["Provider app", "/provider"], ["Verification", "/info/verification"], ["Payouts", "/info/payouts"]] },
  { title: "Company", links: [["About Alihome", "/info/about"], ["Careers", "/info/careers"], ["Contact", "/info/contact"], ["Press", "/info/press"]] },
  { title: "Legal", links: [["Terms", "/info/terms"], ["Privacy", "/info/privacy"], ["Cookies", "/info/cookies"]] },
];

export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("bg-navy text-white", className)}>
      <div className="mx-auto max-w-[1248px] px-6 pt-14 pb-10">
        <div className="flex flex-col justify-between gap-10 lg:flex-row">
          <div className="max-w-[340px]">
            <Logo size={35} tone="navy" />
            <p className="mt-4 text-[13px] leading-[21px] text-white/65">Trusted home services across Nigeria. Launching with cleaning in Lagos.</p>
          </div>
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:gap-16">
            {FOOTER.map((col) => (
              <div key={col.title}>
                <h2 className="mb-3.5 text-[13px] font-bold">{col.title}</h2>
                <ul className="flex flex-col gap-2.5">
                  {col.links.map(([label, href]) => (
                    <li key={label}>
                      <Link href={href} className="text-[13px] text-white/65 hover:text-white">{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-9 flex flex-col justify-between gap-2 border-t border-white/10 pt-6 text-[12px] text-white/55 sm:flex-row">
          <p>© 2026 Alihome. All rights reserved.</p>
          <p>Lagos, Nigeria · Demo site, no real payments are taken</p>
        </div>
      </div>
    </footer>
  );
}
