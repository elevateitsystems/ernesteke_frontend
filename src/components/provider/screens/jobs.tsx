"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarDays, CalendarX, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Segmented } from "@/components/shared/controls";
import { PageHeader } from "@/components/shared/mobile";
import { Card, EmptyState, StatusBadge } from "@/components/shared/ui";
import { customers, DATE_OPTIONS } from "@/data/seed";
import type { Booking } from "@/lib/types";
import { providerStatus, useProviderData } from "../data";
import { JobCard } from "../job-cards";
import { ProviderPage } from "../shell";

type Tab = "upcoming" | "awaiting" | "completed";

function CalendarDialog({ jobs }: { jobs: Booking[] }) {
  const order = ["Today", ...DATE_OPTIONS.map((d) => d.value)];
  const dates = [...new Set(jobs.map((j) => j.date))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="border-line" aria-label="Calendar"><CalendarDays /></Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle>Schedule</DialogTitle>
        <DialogDescription>Upcoming jobs by date.</DialogDescription>
        {!dates.length && <p className="text-[13px] text-gray">Nothing scheduled yet.</p>}
        {dates.map((date) => (
          <section key={date}>
            <h3 className="mb-2 text-[13px] font-bold">{date}</h3>
            <ul className="flex flex-col gap-2">
              {jobs.filter((j) => j.date === date).map((j) => {
                const status = providerStatus(j);
                return (
                  <li key={j.id} className="flex items-center justify-between gap-3 rounded-[12px] bg-canvas px-3 py-2.5 text-[13px]">
                    <span>{j.time} · {j.title}</span>
                    <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </DialogContent>
    </Dialog>
  );
}

export function JobsScreen({ query }: { query: string }) {
  const { bookings, upcoming } = useProviderData();
  const [tab, setTab] = useState<Tab>("upcoming");
  const groups: Record<Tab, Booking[]> = {
    upcoming,
    awaiting: bookings.filter((b) => b.status === "awaiting_payment"),
    completed: bookings.filter((b) => b.status === "completed"),
  };
  const q = query.trim().toLowerCase();
  // A search looks across every job and request, whatever its status.
  const list = q
    ? bookings.filter((b) => `${b.id} ${b.title} ${b.area} ${customers.find((c) => c.id === b.customerId)?.name ?? ""}`.toLowerCase().includes(q))
    : groups[tab];

  return (
    <>
      <PageHeader title="My jobs" back={false} right={<CalendarDialog jobs={upcoming} />} className="lg:hidden" />
      <ProviderPage title="My jobs" subtitle="Start jobs, mark them done and follow payments." actions={<CalendarDialog jobs={upcoming} />}>
        {q ? (
          <div className="flex items-center justify-between gap-3 text-[13px]">
            <p role="status">{list.length} {list.length === 1 ? "result" : "results"} for “{query}”</p>
            <Button asChild variant="soft" size="xs"><Link href="/provider/jobs"><X />Clear search</Link></Button>
          </div>
        ) : (
          <Segmented
            label="Job status"
            value={tab}
            onChange={setTab}
            className="lg:max-w-md"
            options={[
              { value: "upcoming", label: `Upcoming (${groups.upcoming.length})` },
              { value: "awaiting", label: "Awaiting pay" },
              { value: "completed", label: "Completed" },
            ]}
          />
        )}
        {list.length ? (
          <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4 xl:grid-cols-3">{list.map((b) => <li key={b.id}><JobCard booking={b} /></li>)}</ul>
        ) : (
          <Card><EmptyState icon={CalendarX} title="No jobs here" body="Jobs appear once customers accept your quotations." /></Card>
        )}
      </ProviderPage>
    </>
  );
}
