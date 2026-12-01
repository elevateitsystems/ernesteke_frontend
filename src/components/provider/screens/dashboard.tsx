"use client";

import Link from "next/link";
import { cn } from "cn";
import { Briefcase, CalendarX, Plus, Send, ShieldAlert, Star, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Logo } from "@/components/shared/brand";
import { Avatar, Card, EmptyState, IconTile, Note, StatusBadge } from "@/components/shared/ui";
import { firstName, naira } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sessionActions } from "@/store/slices/session";
import { providerStatus, useCustomer, useProviderData } from "../data";
import { RequestCard, RequestRow } from "../job-cards";
import { ProviderNotifications, ProviderPage, useAvailability } from "../shell";
import { DEMO_PROVIDER_ID } from "@/data/seed";
import type { Booking } from "@/lib/types";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Upcoming({ booking }: { booking: Booking }) {
  const customer = useCustomer(booking.customerId);
  const status = providerStatus(booking);
  const [weekday, day] = booking.date === "Today" ? ["Today", ""] : booking.date.split(/,? /);
  return (
    <li className="flex gap-3 py-3">
      <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-[12px] bg-canvas">
        <span className="text-[12px] leading-4 font-bold">{weekday} {day}</span>
        <span className="text-[10px] leading-3 text-gray">{booking.time}</span>
      </span>
      <div className="min-w-0">
        <h3 className="truncate text-[13px] font-semibold">{booking.title}</h3>
        <p className="truncate text-[12px] text-gray">{customer.name} · {booking.area}</p>
        <StatusBadge tone={status.tone} className="mt-1">{status.label}</StatusBadge>
      </div>
    </li>
  );
}

export function ProviderDashboard() {
  const dispatch = useAppDispatch();
  const { me, requests, upcoming } = useProviderData();
  const availability = useAvailability();
  const days = useAppSelector((s) => s.session.provider.workingDays);
  const wallet = useAppSelector((s) => s.finance.wallet);
  const pending = useAppSelector((s) => s.finance.withdrawals.filter((w) => w.providerId === DEMO_PROVIDER_ID && (w.status === "pending" || w.status === "approved")).reduce((sum, w) => sum + w.amount, 0));
  const next = upcoming[0];

  const stats = [
    { label: "New requests", value: requests.length, detail: "Waiting for your quote", icon: Send, tone: "warning" as const, href: "/provider/requests" },
    { label: "Active jobs", value: upcoming.length, detail: next ? `Next: ${next.date.toLowerCase()} ${next.time}` : "Nothing scheduled", icon: Briefcase, tone: "success" as const, href: "/provider/jobs" },
    { label: "Wallet balance", value: naira(wallet.balance), detail: `${naira(pending)} pending withdrawal`, icon: Wallet, tone: "info" as const, href: "/provider/wallet" },
    { label: "Rating", value: me.rating.toFixed(1), detail: `${me.reviewCount} reviews`, icon: Star, tone: "warning" as const, href: "/provider/reviews" },
  ];
  const verification = me.status !== "verified" && (
    <Link href="/provider/verification" className="block">
      <Note icon={ShieldAlert} tone="amber">
        {me.status === "pending" ? "Your verification is in review. " : `Your account is ${me.status}. `}
        <span className="font-bold underline">View status</span>
      </Note>
    </Link>
  );
  const noRequests = <EmptyState icon={CalendarX} title="No new requests" body="New job requests from customers will appear here." className="py-8" />;

  function toggleDay(day: string) {
    const nextDays = days.includes(day) ? days.filter((d) => d !== day) : [...days, day];
    if (!nextDays.length) return toast.error("Keep at least one working day.");
    dispatch(sessionActions.updateProviderSettings({ workingDays: nextDays }));
  }

  return (
    <>
      {/* Phones and tablets */}
      <div className="flex flex-col gap-4 bg-glow px-6 pt-4 pb-6 lg:hidden">
        <div className="flex items-center justify-between">
          <Logo size={32} />
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-navy px-3.5 py-1.5 text-[11px] font-semibold text-white">Provider</span>
            <ProviderNotifications />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Avatar src={me.avatar} alt="" size={52} />
          <div>
            <h1 className="text-[18px] leading-6 font-bold">Good morning, {firstName(me.name)}</h1>
            <p className="text-[13px] text-gray">{me.business} · {availability.areas[0]}</p>
          </div>
        </div>
        <label className="flex cursor-pointer items-center justify-between gap-4 rounded-[20px] bg-navy-gradient px-4 py-3.5 text-white">
          <span>
            <span className="block text-[14px] font-semibold">{availability.available ? "You're available" : "You're away"}</span>
            <span className="block text-[11px] text-white/65">{availability.caption}</span>
          </span>
          <Switch checked={availability.available} onCheckedChange={availability.set} />
        </label>
        {verification}
        <ul className="grid grid-cols-3 gap-2.5">
          {[stats[0], stats[1], stats[3]].map((s) => (
            <li key={s.label}>
              <Link href={s.href} className="block rounded-[18px] bg-white px-3 py-3 shadow-card">
                <span className="block text-[20px] leading-7 font-bold">{s.value}</span>
                <span className="block text-[11px] text-gray">{s.label}</span>
              </Link>
            </li>
          ))}
        </ul>
        <div className="flex items-center justify-between pt-1">
          <h2 className="text-[17px] font-semibold">Job requests</h2>
          <Link href="/provider/requests" className="text-[13px] font-semibold text-teal">See all</Link>
        </div>
        {requests.length ? (
          <ul className="flex flex-col gap-3">{requests.slice(0, 2).map((b) => <li key={b.id}><RequestCard booking={b} /></li>)}</ul>
        ) : <Card>{noRequests}</Card>}
      </div>

      {/* Desktop */}
      <div className="hidden lg:block">
        <ProviderPage title={`Good morning, ${firstName(me.name)}`} subtitle="Here are your new requests and upcoming jobs." actions={<Button asChild size="lg"><Link href="/provider/services/new"><Plus />Add service</Link></Button>}>
          {verification}
          <ul className="grid grid-cols-4 gap-4">
            {stats.map((s) => (
              <li key={s.label}>
                <Link href={s.href} className="block rounded-[20px] bg-white p-5 shadow-card transition hover:-translate-y-0.5">
                  <span className="flex items-start justify-between">
                    <span className="text-[12px] text-gray">{s.label}</span>
                    <IconTile icon={s.icon} tone={s.tone} className="size-8 rounded-[10px]" />
                  </span>
                  <span className="block text-[24px] leading-8 font-extrabold tracking-[-0.4px]">{s.value}</span>
                  <span className="block truncate text-[11px] text-gray">{s.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-bold">Job requests</h2>
                <Link href="/provider/requests" className="text-[12px] font-semibold text-teal">View all</Link>
              </div>
              {requests.length ? <ul className="divide-y divide-line">{requests.slice(0, 4).map((b) => <RequestRow key={b.id} booking={b} />)}</ul> : noRequests}
            </Card>
            <div className="flex flex-col gap-4">
              <Card className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-[16px] font-bold">Upcoming jobs</h2>
                  <Link href="/provider/jobs" className="text-[12px] font-semibold text-teal">Calendar</Link>
                </div>
                {upcoming.length ? <ul className="divide-y divide-line">{upcoming.slice(0, 3).map((b) => <Upcoming key={b.id} booking={b} />)}</ul> : <p className="py-4 text-[13px] text-gray">Nothing scheduled yet.</p>}
              </Card>
              <Card className="flex flex-col gap-3 p-5">
                <label className="flex cursor-pointer items-center justify-between text-[16px] font-bold">
                  Availability
                  <Switch checked={availability.available} onCheckedChange={availability.set} />
                </label>
                <div className="flex gap-1.5">
                  {DAYS.map((d) => (
                    <button key={d} type="button" aria-pressed={days.includes(d)} onClick={() => toggleDay(d)} className={cn("h-8 flex-1 rounded-[10px] text-[11px] font-semibold", days.includes(d) ? "bg-teal-50 text-teal-700" : "bg-canvas text-subtle")}>{d}</button>
                  ))}
                </div>
                <p className="text-[11px] leading-4 text-gray">Working hours 7:00 AM – 6:00 PM · {availability.areas.join(", ")}</p>
              </Card>
            </div>
          </div>
        </ProviderPage>
      </div>
    </>
  );
}
