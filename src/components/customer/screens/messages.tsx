"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { BadgeCheck, EllipsisVertical, Info, Phone, SquarePen } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { visibleTo, statusMeta } from "@/components/shared/booking-status";
import { Conversation } from "@/components/shared/chat";
import { SearchField } from "@/components/shared/controls";
import { CallButton } from "@/components/shared/dialogs";
import { BackButton, PageHeader } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { Avatar, Detail, Note, Photo, StatusBadge } from "@/components/shared/ui";
import { DEMO_CUSTOMER_ID } from "@/data/seed";
import type { Thread } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";
import { useProvider } from "../service-cards";

function preview(thread: Thread) {
  const last = thread.messages.at(-1);
  if (!last) return "No messages yet";
  if (last.quoteId) return "Official quotation";
  return last.text ?? "Sent a photo";
}

function ThreadList({ activeId }: { activeId?: string }) {
  const [query, setQuery] = useState("");
  const threads = useAppSelector((s) => s.chat.threads);
  const providers = useAppSelector((s) => s.marketplace.providers);
  const rows = threads
    .filter((t) => t.customerId === DEMO_CUSTOMER_ID)
    .map((t) => ({ thread: t, provider: providers.find((p) => p.id === t.providerId)! }))
    .filter((r) => r.provider?.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <SearchField value={query} onChange={setQuery} placeholder="Search conversations" className="mx-6 shrink-0 border border-line bg-white lg:mx-4" />
      <ul className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 lg:px-3">
        {rows.map(({ thread, provider }) => (
          <li key={thread.id}>
            <Link href={`/messages/${provider.id}`} aria-current={provider.id === activeId ? "page" : undefined} className={cn("flex items-center gap-3 rounded-[16px] px-3 py-3 outline-none hover:bg-white focus-visible:ring-4 focus-visible:ring-teal/30 lg:hover:bg-canvas", provider.id === activeId && "lg:bg-teal-50")}>
              <Avatar src={provider.avatar} alt="" size={42} />
              <span className="min-w-0 flex-1">
                <span className="flex justify-between gap-2">
                  <span className="truncate text-[13px] font-semibold">{provider.name}</span>
                  <span className="shrink-0 text-[11px] text-subtle">{thread.messages.at(-1)?.time}</span>
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-[12px] text-gray">{preview(thread)}</span>
                  {thread.unreadCustomer > 0 && <span className="size-2 shrink-0 rounded-full bg-teal" aria-label="Unread" />}
                </span>
              </span>
            </Link>
          </li>
        ))}
        {!rows.length && <li className="py-8 text-center text-[13px] text-gray">No conversations found.</li>}
      </ul>
    </div>
  );
}

function RequestPanel({ providerId }: { providerId: string }) {
  const booking = useAppSelector((s) =>
    s.bookings.items.filter(visibleTo("customer")).find((b) => b.customerId === DEMO_CUSTOMER_ID && b.providerId === providerId),
  );
  if (!booking) {
    return <p className="p-5 text-[13px] text-gray">No request with this provider yet.</p>;
  }
  const status = statusMeta(booking.status);
  return (
    <div className="flex flex-col gap-4 p-5">
      <h2 className="text-[14px] font-bold">Request details</h2>
      <div className="relative h-[130px] overflow-hidden rounded-[16px]"><Photo src={booking.image} alt="" sizes="300px" /></div>
      <dl className="flex flex-col gap-3">
        <Detail label="Service">{booking.title}</Detail>
        <Detail label="Date">{booking.date} · {booking.time}</Detail>
        <Detail label="Address">{booking.area}</Detail>
        <Detail label="Status"><StatusBadge tone={status.tone}>{booking.status === "quoted" ? "Quote received" : status.label}</StatusBadge></Detail>
      </dl>
      <Note icon={Info}>Accepting the quote books the job. You pay via Paystack after you confirm it&apos;s done.</Note>
      <Button asChild variant="outline" size="lg">
        <Link href={booking.quoteId ? `/quotations/${booking.quoteId}` : `/bookings/${booking.id}`}>
          {booking.quoteId ? "View full quotation" : "View booking"}
        </Link>
      </Button>
    </div>
  );
}

export function MessagesScreen({ providerId }: { providerId?: string }) {
  const firstThread = useAppSelector((s) => s.chat.threads.find((t) => t.customerId === DEMO_CUSTOMER_ID)?.providerId);
  const activeId = providerId ?? firstThread ?? "";
  const provider = useProvider(activeId);
  const subtitle = useAppSelector(
    (s) => s.bookings.items.filter(visibleTo("customer")).find((b) => b.providerId === activeId && b.customerId === DEMO_CUSTOMER_ID)?.title,
  );

  if (providerId && !provider) return <Missing what="Conversation" href="/messages" action="All messages" />;

  const header = provider && (
    <header className="flex shrink-0 items-center gap-3 border-b border-line bg-white px-5 py-3">
      <BackButton fallback="/messages" className="lg:hidden" />
      <Avatar src={provider.avatar} alt="" size={40} online />
      <div className="min-w-0 flex-1">
        <h1 className="flex items-center gap-1 text-[14px] font-bold">
          <span className="truncate">{provider.name}</span>
          {provider.status === "verified" && <BadgeCheck className="size-4 shrink-0 fill-teal text-white" />}
        </h1>
        <p className="truncate text-[12px] text-teal">Online<span className="hidden lg:inline">{subtitle ? ` · ${subtitle}` : ""}</span></p>
      </div>
      <CallButton name={provider.name} phone={provider.phone}>
        <Button variant="flat" size="icon" className="lg:w-auto lg:border-line-strong lg:bg-white lg:px-4 lg:text-navy lg:hover:bg-surface" aria-label={`Call ${provider.name}`}>
          <Phone /><span className="hidden lg:inline">Call</span>
        </Button>
      </CallButton>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="icon" className="hidden border-line lg:inline-flex" aria-label="Conversation options"><EllipsisVertical /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuItem asChild><Link href="/bookings">My bookings</Link></DropdownMenuItem>
          <DropdownMenuItem asChild><Link href="/info/help">Report a problem</Link></DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );

  return (
    <div className={cn("flex flex-1 flex-col lg:grid lg:h-[calc(100dvh-77px)] lg:flex-none lg:grid-cols-[300px_minmax(0,1fr)] xl:grid-cols-[320px_minmax(0,1fr)_320px]", providerId && "h-dvh")}>
      <aside className={cn("flex min-h-0 flex-1 flex-col border-line lg:border-r lg:bg-white", providerId && "hidden lg:flex")}>
        <div className="lg:hidden"><PageHeader title="Messages" back="/" right={<Button asChild variant="outline" size="icon" className="border-line"><Link href="/services" aria-label="New conversation"><SquarePen /></Link></Button>} /></div>
        <div className="hidden items-center justify-between px-5 pt-5 pb-4 lg:flex">
          <h2 className="text-[18px] font-bold">Messages</h2>
          <Button asChild variant="ghost" size="icon" className="text-navy"><Link href="/services" aria-label="New conversation"><SquarePen /></Link></Button>
        </div>
        <ThreadList activeId={activeId} />
      </aside>
      <section className={cn("min-h-0 flex-1 flex-col lg:flex", providerId ? "flex" : "hidden")}>
        {provider ? (
          <>
            {header}
            {/* Without a chosen thread the pane is only shown on desktop, where it is visible. */}
            <DesktopAwareConversation providerId={activeId} chosen={Boolean(providerId)} />
          </>
        ) : null}
      </section>
      {provider && (
        <aside className="hidden min-h-0 overflow-y-auto border-l border-line bg-white xl:block">
          <RequestPanel providerId={activeId} />
        </aside>
      )}
    </div>
  );
}

/** Avoids marking a thread as read while it is hidden behind the list on phones. */
function DesktopAwareConversation({ providerId, chosen }: { providerId: string; chosen: boolean }) {
  const [desktop] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  if (!chosen && !desktop) return null;
  return <Conversation providerId={providerId} customerId={DEMO_CUSTOMER_ID} side="customer" />;
}
