"use client";

import { usePathname } from "next/navigation";
import { Hydrated } from "@/components/shared/hydrated";
import { TabBar } from "@/components/shared/mobile";
import { CUSTOMER_TABS, Footer, TopNav } from "./nav";

/** Screens that show the bottom tab bar on phones. Detail screens use their own action bar. */
const TAB_SCREENS = [/^\/$/, /^\/services$/, /^\/bookings$/, /^\/messages$/, /^\/notifications$/, /^\/profile(\/.*)?$/, /^\/how-it-works$/, /^\/info\//];

export function CustomerShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const tabs = TAB_SCREENS.some((r) => r.test(path));
  const footer = path === "/" || path === "/how-it-works" || path.startsWith("/info/");
  return (
    <Hydrated>
      <div className="flex min-h-dvh flex-col">
        <TopNav />
        <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col lg:max-w-none">{children}</main>
        {footer && <Footer className="hidden lg:block" />}
        {tabs && <TabBar items={CUSTOMER_TABS} className="lg:hidden" />}
      </div>
    </Hydrated>
  );
}
