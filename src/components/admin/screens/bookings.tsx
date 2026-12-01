"use client";

import { useState } from "react";
import { Download, FileCheck, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { statusMeta, isActive } from "@/components/shared/booking-status";
import { Chip, SearchField } from "@/components/shared/controls";
import { ConfirmDialog } from "@/components/shared/dialogs";
import { Avatar, Card, Detail, Photo, StatusBadge, type Tone } from "@/components/shared/ui";
import { Timeline, type Step } from "@/components/shared/timeline";
import { downloadCsv } from "@/lib/download";
import { commissionOf, naira, payoutOf } from "@/lib/format";
import type { Booking, Quote } from "@/lib/types";
import { cancelBooking } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { threadId } from "@/store/slices/chat";
import { useAllBookings, useCustomerLookup, useProviderLookup } from "../data";
import { AdminPage, DetailPanel, EmptyRow, rowButton, Table, useWide } from "../ui";

type QuoteState = "Sent" | "Accepted" | "Declined" | "Paid";

function quoteState(booking: Booking, quote?: Quote): { label: QuoteState; tone: Tone } | null {
  if (booking.paidAt) return { label: "Paid", tone: "success" };
  if (quote?.status === "sent") return { label: "Sent", tone: "warning" };
  if (quote?.status === "declined" || booking.status === "declined") return booking.amount ? { label: "Declined", tone: "danger" } : null;
  if (quote?.status === "accepted" || booking.acceptedAt) return { label: "Accepted", tone: "success" };
  return null;
}

const BOOKING_FILTERS = [
  ["all", "All statuses"], ["pending", "Quote pending"], ["scheduled", "Scheduled"], ["in_progress", "In progress"],
  ["awaiting_payment", "Awaiting payment"], ["completed", "Completed"], ["cancelled", "Cancelled"],
] as const;
const QUOTE_FILTERS = [["all", "All quotations"], ["Sent", "Sent"], ["Accepted", "Accepted"], ["Declined", "Declined"], ["Paid", "Paid"]] as const;

function matches(filter: string, b: Booking, state: QuoteState | undefined, mode: Mode) {
  if (filter === "all") return true;
  if (mode === "quotations") return state === filter;
  if (filter === "pending") return b.status === "requested" || b.status === "quoted";
  if (filter === "cancelled") return b.status === "cancelled" || b.status === "declined";
  return b.status === filter;
}

function timeline(b: Booking, quote?: Quote): Step[] {
  if (b.status === "cancelled") return [{ title: "Request received", detail: b.requestedAt, state: "done" }, { title: "Booking cancelled", detail: b.cancelReason, state: "current" }];
  const quoted = Boolean(b.quoteId || b.amount);
  const accepted = Boolean(b.acceptedAt);
  const started = Boolean(b.startedAt);
  const done = Boolean(b.completedAt);
  const rows: [string, string | undefined, boolean][] = [
    [quoted ? `Quotation ${quote?.id ?? ""} sent` : "Waiting for quotation", quoted && b.amount ? naira(b.amount) : b.requestedAt, quoted],
    [b.status === "declined" ? "Declined" : "Accepted by customer", b.acceptedAt, accepted],
    ["Job started", b.startedAt, started],
    [done ? "Completion confirmed" : "Awaiting completion", b.completedAt ?? "Customer confirms, then pays", done],
    ["Paystack payment", b.paidAt ?? "Verified by webhook (simulated)", Boolean(b.paidAt)],
  ];
  const current = rows.findIndex(([, , ok]) => !ok);
  return rows.map(([title, detail, ok], i) => ({ title, detail, state: ok ? "done" : i === current ? "current" : "todo" }));
}

function ChatHistory({ booking }: { booking: Booking }) {
  const messages = useAppSelector((s) => s.chat.threads.find((t) => t.id === threadId(booking.providerId, booking.customerId))?.messages);
  const customer = useCustomerLookup()(booking.customerId);
  const provider = useProviderLookup()(booking.providerId);
  return (
    <Dialog>
      <DialogTrigger asChild><Button variant="outline" size="lg" className="flex-1"><MessageCircle />View chat</Button></DialogTrigger>
      <DialogContent>
        <DialogTitle>Chat history</DialogTitle>
        <DialogDescription>{customer.name} and {provider?.name}. Read only.</DialogDescription>
        {!messages?.length && <p className="text-[13px] text-gray">No messages between them yet.</p>}
        <ul className="flex flex-col gap-2.5">
          {messages?.map((m) => (
            <li key={m.id} className="rounded-[14px] bg-offwhite px-3.5 py-2.5 text-[13px]">
              <span className="flex justify-between text-[11px] text-gray"><strong>{m.from === "customer" ? customer.name : provider?.name}</strong>{m.time}</span>
              {m.text && <p className="break-words">{m.text}</p>}
              {m.quoteId && <p className="font-semibold">Sent quotation {m.quoteId}</p>}
              {m.image && <span className="relative mt-1 block h-24 w-36 overflow-hidden rounded-[10px]"><Photo src={m.image} alt="Shared photo" sizes="144px" /></span>}
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}

function Panel({ booking }: { booking: Booking }) {
  const dispatch = useAppDispatch();
  const quote = useAppSelector((s) => s.bookings.quotes.find((q) => q.id === booking.quoteId));
  const customer = useCustomerLookup()(booking.customerId);
  const provider = useProviderLookup()(booking.providerId);
  const status = statusMeta(booking.status, "admin");
  const state = quoteState(booking, quote);
  return (
    <>
      <div className="flex items-center justify-between gap-2 xl:pr-0">
        <h2 className="text-[16px] font-bold">{booking.id}</h2>
        <StatusBadge tone={status.tone} className="mr-8 xl:mr-0">{status.label}</StatusBadge>
      </div>
      {booking.amount ? (
        <div className="overflow-hidden rounded-[18px] border border-line">
          <div className="flex items-center gap-2.5 bg-navy-gradient px-3.5 py-3 text-white">
            <span className="flex size-8 items-center justify-center rounded-[10px] bg-white/10"><FileCheck className="size-4" /></span>
            <span>
              <span className="block text-[13px] font-semibold">Official quotation</span>
              <span className="block text-[11px] text-white/65">{booking.quoteId ?? "Accepted offline"}{state && ` · ${state.label}`}</span>
            </span>
          </div>
          <div className="flex flex-col gap-2 p-3.5">
            <p className="text-[24px] font-extrabold tracking-[-0.4px]">{naira(booking.amount)}</p>
            <dl className="flex flex-col gap-1.5">
              <Detail label="Commission 10%">{naira(commissionOf(booking.amount))}</Detail>
              <Detail label="Provider 90%">{naira(payoutOf(booking.amount))}</Detail>
            </dl>
          </div>
        </div>
      ) : (
        <p className="rounded-[14px] bg-offwhite p-3.5 text-[13px] text-gray">No quotation has been sent yet.</p>
      )}
      <dl className="flex flex-col gap-3">
        <Detail label="Customer">{customer.name}</Detail>
        <Detail label="Provider">{provider?.name}</Detail>
        <Detail label="Address">{booking.address}</Detail>
      </dl>
      <h3 className="text-[13px] font-semibold">Timeline</h3>
      <Timeline steps={timeline(booking, quote)} />
      <div className="flex gap-2.5 pt-2">
        <ChatHistory booking={booking} />
        {isActive(booking) && (
          <ConfirmDialog title={`Cancel ${booking.id}?`} description="The customer and provider will see this booking as cancelled." confirmLabel="Cancel booking" destructive onConfirm={() => { dispatch(cancelBooking(booking.id, "Cancelled by admin")); toast.success("Booking cancelled."); }}>
            <Button variant="danger" size="lg" className="flex-1">Cancel booking</Button>
          </ConfirmDialog>
        )}
      </div>
    </>
  );
}

type Mode = "bookings" | "quotations";

export function AdminBookingsScreen({ mode, query: initialQuery, initialId }: { mode: Mode; query: string; initialId: string }) {
  const bookings = useAllBookings();
  const quotes = useAppSelector((s) => s.bookings.quotes);
  const customer = useCustomerLookup();
  const provider = useProviderLookup();
  const wide = useWide();
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState<string | null>(initialId || null);

  const q = query.trim().toLowerCase();
  const rows = bookings
    .map((booking) => ({ booking, quote: quotes.find((x) => x.id === booking.quoteId) }))
    .map((r) => ({ ...r, state: quoteState(r.booking, r.quote) }))
    .filter((r) => mode === "bookings" || r.booking.amount)
    .filter((r) => matches(filter, r.booking, r.state?.label, mode))
    .filter((r) => !q || `${r.booking.id} ${r.booking.quoteId ?? ""} ${r.booking.title} ${r.booking.area} ${customer(r.booking.customerId).name} ${provider(r.booking.providerId)?.name}`.toLowerCase().includes(q));
  const current = bookings.find((b) => b.id === selected) ?? (wide ? rows[0]?.booking : undefined);

  const exportCsv = () => {
    downloadCsv(`alihome-${mode}.csv`, [
      ["Booking", "Quotation", "Customer", "Provider", "Service", "Area", "Date", "Amount (NGN)", "Status"],
      ...rows.map(({ booking: b }) => [b.id, b.quoteId ?? "", customer(b.customerId).name, provider(b.providerId)?.name ?? "", b.title, b.area, b.date, b.amount ?? "", statusMeta(b.status, "admin").label]),
    ]);
    toast.success("CSV downloaded.");
  };

  return (
    <AdminPage
      title={mode === "bookings" ? "Bookings & quotations" : "Quotations"}
      subtitle={mode === "bookings" ? "Every request, official quotation and booking status in one place." : "Every official quotation and where it stands."}
      actions={<Button variant="outline" size="lg" onClick={exportCsv}><Download />Export CSV</Button>}
    >
      <div className="flex flex-wrap items-center gap-2">
        {(mode === "bookings" ? BOOKING_FILTERS : QUOTE_FILTERS).map(([value, label]) => (
          <Chip key={value} selected={filter === value} onClick={() => { setFilter(value); setSelected(null); }}>{label}</Chip>
        ))}
        <SearchField value={query} onChange={setQuery} placeholder="Search this list" className="h-9 w-full border border-line bg-white sm:ml-auto sm:w-60" />
      </div>
      <div className="flex gap-4">
        <Card className="min-w-0 flex-1 self-start p-4">
          <Table label={mode} headings={["Booking / quote", "Customer", "Provider", "Service", "Quote", "Status"]} minWidth={720}>
            {rows.map(({ booking: b, state }) => {
              const status = statusMeta(b.status, "admin");
              return (
                <tr key={b.id} {...rowButton(b.id === current?.id, () => setSelected(b.id))}>
                  <td className="whitespace-nowrap">
                    <button type="button" onClick={() => setSelected(b.id)} className="block font-semibold hover:text-teal">{b.id}</button>
                    <span className="block text-[12px] text-gray">{b.quoteId ?? "—"}</span>
                  </td>
                  <td><span className="flex items-center gap-2 font-semibold whitespace-nowrap"><Avatar src={customer(b.customerId).avatar} alt="" size={28} />{customer(b.customerId).name}</span></td>
                  <td className="whitespace-nowrap">{provider(b.providerId)?.name}</td>
                  <td><span className="block max-w-[150px] truncate" title={b.title}>{b.title}</span><span className="block max-w-[150px] truncate text-[12px] text-gray">{b.area} · {b.date}</span></td>
                  <td>
                    <span className="block font-semibold">{b.amount ? naira(b.amount) : "—"}</span>
                    {state && <StatusBadge tone={state.tone} dot={false} className="h-5">{state.label}</StatusBadge>}
                  </td>
                  <td><StatusBadge tone={status.tone}>{status.label}</StatusBadge></td>
                </tr>
              );
            })}
            {!rows.length && <EmptyRow columns={6}>Nothing matches these filters.</EmptyRow>}
          </Table>
        </Card>
        {current && (
          <DetailPanel open={Boolean(selected)} onClose={() => setSelected(null)} label={`Details for ${current.id}`} className="w-[310px]">
            <Panel booking={current} />
          </DetailPanel>
        )}
      </div>
    </AdminPage>
  );
}
