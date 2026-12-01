"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { MessageCircle, Phone, ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { visibleTo } from "@/components/shared/booking-status";
import { Conversation } from "@/components/shared/chat";
import { SearchField } from "@/components/shared/controls";
import { CallButton } from "@/components/shared/dialogs";
import { BackButton, PageHeader } from "@/components/shared/mobile";
import { Avatar, EmptyState } from "@/components/shared/ui";
import { customers, DEMO_PROVIDER_ID } from "@/data/seed";
import type { Thread } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";
import { useCustomer } from "../data";

function ThreadRow({ thread, active }: { thread: Thread; active: boolean }) {
  const customer = useCustomer(thread.customerId);
  const last = thread.messages.at(-1);
  return (
    <li>
      <Link href={`/provider/messages/${thread.customerId}`} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 rounded-[16px] px-3 py-3 outline-none hover:bg-white focus-visible:ring-4 focus-visible:ring-teal/30 lg:hover:bg-canvas", active && "lg:bg-teal-50")}>
        <Avatar src={customer.avatar} alt="" size={42} />
        <span className="min-w-0 flex-1">
          <span className="flex justify-between gap-2">
            <span className="truncate text-[13px] font-semibold">{customer.name}</span>
            <span className="shrink-0 text-[11px] text-subtle">{last?.time}</span>
          </span>
          <span className="flex items-center justify-between gap-2">
            <span className="truncate text-[12px] text-gray">{last?.quoteId ? "Official quotation" : (last?.text ?? "Photo")}</span>
            {thread.unreadProvider > 0 && <span className="size-2 shrink-0 rounded-full bg-teal" aria-label="Unread" />}
          </span>
        </span>
      </Link>
    </li>
  );
}

function ChatPane({ customerId, chosen }: { customerId: string; chosen: boolean }) {
  const customer = useCustomer(customerId);
  const request = useAppSelector((s) =>
    s.bookings.items.filter(visibleTo("provider")).find((b) => b.providerId === DEMO_PROVIDER_ID && b.customerId === customerId && b.status === "requested"),
  );
  // Without a chosen thread this pane is hidden on phones, so it must not mark anything as read there.
  const [desktop] = useState(() => window.matchMedia("(min-width: 1024px)").matches);
  return (
    <>
      <header className="flex shrink-0 items-center gap-3 border-b border-line bg-white px-5 py-3">
        <BackButton fallback="/provider/messages" className="lg:hidden" />
        <Avatar src={customer.avatar} alt="" size={40} />
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-[14px] font-bold">{customer.name}</h1>
          <p className="truncate text-[12px] text-gray">{request ? `${request.title} · ${request.date}` : "Customer"}</p>
        </div>
        {request && (
          <Button asChild variant="soft" size="sm" className="max-sm:size-10 max-sm:px-0">
            <Link href={`/provider/requests/${request.id}`} aria-label="Send quote">
              <ReceiptText className="sm:hidden" /><span className="max-sm:hidden">Send quote</span>
            </Link>
          </Button>
        )}
        <CallButton name={customer.name} phone="+234 803 412 7790">
          <Button variant="flat" size="icon" aria-label={`Call ${customer.name}`}><Phone /></Button>
        </CallButton>
      </header>
      {(chosen || desktop) && <Conversation providerId={DEMO_PROVIDER_ID} customerId={customerId} side="provider" />}
    </>
  );
}

export function ProviderMessagesScreen({ customerId }: { customerId?: string }) {
  const [query, setQuery] = useState("");
  const threads = useAppSelector((s) => s.chat.threads).filter((t) => t.providerId === DEMO_PROVIDER_ID);
  const name = (id: string) => customers.find((c) => c.id === id)?.name ?? "Customer";
  const rows = threads.filter((t) => name(t.customerId).toLowerCase().includes(query.trim().toLowerCase()));
  const activeId = customerId && customers.some((c) => c.id === customerId) ? customerId : threads[0]?.customerId;

  return (
    <div className={cn("flex flex-1 flex-col lg:grid lg:h-[calc(100dvh-76px)] lg:flex-none lg:grid-cols-[300px_minmax(0,1fr)]", customerId && "h-dvh")}>
      <aside className={cn("flex min-h-0 flex-1 flex-col gap-3 border-line lg:border-r lg:bg-white", customerId && "hidden lg:flex")}>
        <div className="lg:hidden"><PageHeader title="Messages" back={false} /></div>
        <h2 className="hidden px-5 pt-5 text-[18px] font-bold lg:block">Messages</h2>
        <SearchField value={query} onChange={setQuery} placeholder="Search customers" className="mx-6 shrink-0 border border-line bg-white lg:mx-4" />
        <ul className="min-h-0 flex-1 overflow-y-auto px-4 pb-4 lg:px-3">
          {rows.map((t) => <ThreadRow key={t.id} thread={t} active={t.customerId === activeId} />)}
          {!rows.length && <li className="py-8 text-center text-[13px] text-gray">No conversations found.</li>}
        </ul>
      </aside>
      <section className={cn("min-h-0 flex-1 flex-col lg:flex", customerId ? "flex" : "hidden")}>
        {activeId ? (
          <ChatPane key={activeId} customerId={activeId} chosen={Boolean(customerId)} />
        ) : (
          <EmptyState icon={MessageCircle} title="No messages yet" />
        )}
      </section>
    </div>
  );
}
