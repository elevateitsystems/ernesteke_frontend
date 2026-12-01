"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { BellOff, Check, CreditCard, FileCheck, MessageCircle, Settings, Sparkles, Star, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/shared/controls";
import { PageHeader } from "@/components/shared/mobile";
import { EmptyState, IconTile, type Tone } from "@/components/shared/ui";
import type { NotificationKind } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { supportActions } from "@/store/slices/support";

const ICONS: Record<NotificationKind, [LucideIcon, Tone]> = {
  quote: [FileCheck, "success"],
  message: [MessageCircle, "info"],
  confirmed: [Check, "success"],
  payment: [CreditCard, "warning"],
  offer: [Sparkles, "warning"],
  rate: [Star, "neutral"],
};

const FILTERS = [
  { value: "all", label: "All", kinds: null },
  { value: "bookings", label: "Bookings", kinds: ["quote", "message", "confirmed", "payment", "rate"] },
  { value: "offers", label: "Offers", kinds: ["offer"] },
] as const;

export function NotificationsScreen() {
  const dispatch = useAppDispatch();
  const all = useAppSelector((s) => s.support.notifications);
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all");
  const kinds = FILTERS.find((f) => f.value === filter)!.kinds as readonly string[] | null;
  const list = kinds ? all.filter((n) => kinds.includes(n.kind)) : all;
  const unread = all.some((n) => n.unread);

  return (
    <div className="flex flex-1 flex-col pb-6 lg:mx-auto lg:w-full lg:max-w-[640px] lg:py-8">
      <PageHeader
        title="Notifications"
        back="/"
        right={<Button asChild variant="outline" size="icon" className="border-line"><Link href="/profile/notifications" aria-label="Notification settings"><Settings /></Link></Button>}
      />
      <div className="flex flex-wrap items-center gap-2 px-6 py-2">
        {FILTERS.map((f) => <Chip key={f.value} selected={filter === f.value} onClick={() => setFilter(f.value)}>{f.label}</Chip>)}
        <Button variant="link" size="inline" className="ml-auto text-[12px]" disabled={!unread} onClick={() => { dispatch(supportActions.readAllNotifications()); toast.success("All notifications marked as read."); }}>
          Mark all read
        </Button>
      </div>
      {!list.length && <EmptyState icon={BellOff} title="Nothing here yet" body="Updates about your bookings and offers will show up here." />}
      {(["Today", "Earlier"] as const).map((day) => {
        const rows = list.filter((n) => n.day === day);
        if (!rows.length) return null;
        return (
          <section key={day} className="px-6">
            <h2 className="pt-3 pb-1 text-[11px] font-semibold tracking-[0.88px] text-gray uppercase">{day}</h2>
            <ul className="divide-y divide-line">
              {rows.map((n) => {
                const [icon, tone] = ICONS[n.kind];
                return (
                  <li key={n.id}>
                    <Link href={n.href} onClick={() => dispatch(supportActions.readNotification(n.id))} className="flex gap-3 rounded-lg py-3.5 outline-none focus-visible:ring-4 focus-visible:ring-teal/30">
                      <IconTile icon={icon} tone={tone} className="size-11" />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-3">
                          <span className={cn("text-[13px]", n.unread ? "font-bold" : "font-semibold")}>{n.title}</span>
                          <span className="flex shrink-0 items-center gap-2 text-[11px] text-subtle">
                            {n.time}
                            <span className={cn("size-2 rounded-full", n.unread ? "bg-teal" : "bg-transparent")}>{n.unread && <span className="sr-only">Unread</span>}</span>
                          </span>
                        </span>
                        <span className="block pr-5 text-[12px] leading-[17px] text-gray">{n.body}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
