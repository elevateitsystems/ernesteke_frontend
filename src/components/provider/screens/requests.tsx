"use client";

import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { CalendarDays, CalendarX, CircleCheck, Clock, MapPin, MessageCircle, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Segmented } from "@/components/shared/controls";
import { CallButton } from "@/components/shared/dialogs";
import { FormField, type FieldRenderProps } from "@/components/shared/form";
import { BottomBar, PageHeader } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { Avatar, Card, Detail, EmptyState, PhotoStrip, StatusBadge } from "@/components/shared/ui";
import { DATE_OPTIONS, DEMO_PROVIDER_ID, TIME_OPTIONS } from "@/data/seed";
import { commissionOf, naira, payoutOf } from "@/lib/format";
import { sendQuoteSchema, toAmount } from "@/lib/schemas";
import type { Booking } from "@/lib/types";
import { sendQuote } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { threadId } from "@/store/slices/chat";
import { providerStatus, useCustomer, useProviderData } from "../data";
import { DeclineButton, RequestCard } from "../job-cards";
import { ProviderPage } from "../shell";

export function RequestListScreen() {
  const { requests } = useProviderData();
  return (
    <>
      <PageHeader title="Job requests" back="/provider" className="lg:hidden" />
      <ProviderPage title="Job requests" subtitle="Review each request and send an official quotation.">
        {requests.length ? (
          <ul className="grid grid-cols-1 gap-3 pt-2 lg:grid-cols-2 lg:gap-4 lg:pt-0 xl:grid-cols-3">{requests.map((b) => <li key={b.id}><RequestCard booking={b} /></li>)}</ul>
        ) : (
          <Card><EmptyState icon={CalendarX} title="No new requests" body="Requests from customers will appear here. Request a quote in the customer app to try it." /></Card>
        )}
      </ProviderPage>
    </>
  );
}

function PickField({ field, options, icon: Icon }: { field: FieldRenderProps; options: string[]; icon: typeof Clock }) {
  return (
    <Select value={field.value as string} onValueChange={field.onChange}>
      <SelectTrigger id={field.id} aria-invalid={field["aria-invalid"]} className="px-3.5">
        <span className="flex items-center gap-2"><Icon className="size-4 text-gray" /><SelectValue placeholder="Choose" /></span>
      </SelectTrigger>
      <SelectContent position="popper">{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
    </Select>
  );
}

const group = (raw: string) => {
  const digits = raw.replace(/\D/g, "").slice(0, 9);
  return digits ? Number(digits).toLocaleString("en-NG") : "";
};

function QuoteForm({ booking, customerName }: { booking: Booking; customerName: string }) {
  const dispatch = useAppDispatch();
  const dates = DATE_OPTIONS.map((d) => d.value);
  const { control, handleSubmit, formState } = useForm<z.infer<typeof sendQuoteSchema>>({
    resolver: zodResolver(sendQuoteSchema),
    defaultValues: {
      amount: "",
      date: dates.includes(booking.date) ? booking.date : dates[1],
      time: TIME_OPTIONS.includes(booking.time) ? booking.time : TIME_OPTIONS[1],
      note: "",
      validFor: "48 hrs",
    },
  });
  const raw = useWatch({ control, name: "amount" });
  const amount = toAmount(raw) || 0;
  const submit = handleSubmit((v) => {
    dispatch(sendQuote({ bookingId: booking.id, amount: toAmount(v.amount), date: v.date, time: v.time, note: v.note, validFor: v.validFor }));
    toast.success(`Quotation sent to ${customerName}.`);
  });
  const button = <Button type="submit" size="xl" className="w-full" disabled={formState.isSubmitting}><Send />Send quotation</Button>;

  return (
    <form noValidate onSubmit={submit} className="flex flex-1 flex-col lg:flex-none">
      <div className="flex flex-col gap-4 px-6 pb-6 lg:rounded-[20px] lg:bg-white lg:p-6 lg:shadow-card">
        <h2 className="text-[16px] font-bold">Send official quotation</h2>
        <FormField control={control} name="amount" label="Amount">
          {(f) => (
            <div className="flex h-14 items-center gap-2 rounded-[14px] border border-line bg-white px-4 focus-within:border-teal focus-within:shadow-focus has-aria-invalid:border-danger">
              <span className="text-[18px] font-bold text-gray">₦</span>
              <input {...f} onChange={(e) => f.onChange(group(e.target.value))} inputMode="numeric" placeholder="45,000" className="h-full min-w-0 flex-1 bg-transparent text-[20px] font-bold outline-none placeholder:text-dot" />
            </div>
          )}
        </FormField>
        <div className="grid grid-cols-2 gap-3">
          <FormField control={control} name="date" label="Date">{(f) => <PickField field={f} options={dates} icon={CalendarDays} />}</FormField>
          <FormField control={control} name="time" label="Start time">{(f) => <PickField field={f} options={TIME_OPTIONS} icon={Clock} />}</FormField>
        </div>
        <FormField control={control} name="note" label="Scope & notes">
          {(f) => <Textarea {...f} maxLength={300} placeholder="What is included, and what isn't?" className="min-h-[72px]" />}
        </FormField>
        <FormField control={control} name="validFor" label="Quote valid for">
          {(f) => (
            <Segmented label="Quote valid for" value={f.value as "48 hrs"} onChange={f.onChange} options={[{ value: "24 hrs" as "48 hrs", label: "24 hrs" }, { value: "48 hrs", label: "48 hrs" }, { value: "7 days" as "48 hrs", label: "7 days" }]} />
          )}
        </FormField>
        <dl className="flex flex-col gap-2 rounded-[14px] bg-surface p-3.5" aria-live="polite">
          <Detail label="Customer pays">{naira(amount)}</Detail>
          <Detail label="Alihome commission (10%)"><span className="text-danger">−{naira(commissionOf(amount))}</span></Detail>
          <Detail label="You receive (90%)"><span className="text-teal-700">{naira(payoutOf(amount))}</span></Detail>
        </dl>
        <div className="hidden lg:block">{button}</div>
      </div>
      <BottomBar className="lg:hidden">{button}</BottomBar>
    </form>
  );
}

export function RequestDetailScreen({ bookingId }: { bookingId: string }) {
  const booking = useAppSelector((s) => s.bookings.items.find((b) => b.id === bookingId && b.providerId === DEMO_PROVIDER_ID));
  const quote = useAppSelector((s) => s.bookings.quotes.find((q) => q.id === booking?.quoteId));
  const messages = useAppSelector((s) => s.chat.threads.find((t) => t.id === threadId(DEMO_PROVIDER_ID, booking?.customerId ?? ""))?.messages);
  const customer = useCustomer(booking?.customerId ?? "");
  if (!booking) return <Missing what="Job request" href="/provider/requests" action="All requests" />;

  const status = providerStatus(booking);
  const chatHref = `/provider/messages/${booking.customerId}`;
  const phone = "+234 803 412 7790";
  const recent = messages?.filter((m) => m.text).slice(-3) ?? [];

  return (
    <>
      <PageHeader
        title="Job request"
        back="/provider/requests"
        className="lg:hidden"
        right={<CallButton name={customer.name} phone={phone}><Button variant="flat" size="icon" aria-label={`Call ${customer.name}`}><Phone /></Button></CallButton>}
      />
      <div className="flex flex-1 flex-col lg:max-w-[1244px] lg:flex-none lg:px-8 lg:py-7">
        <div className="mb-5 hidden lg:block">
          <h1 className="text-[26px] leading-[34px] font-extrabold tracking-[-0.52px]">Job request {booking.id}</h1>
          <p className="text-[14px] text-gray">Review the customer request and send an official quotation.</p>
        </div>
        <div className="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-5 xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="flex flex-col gap-4 px-6 pt-1 pb-5 lg:p-0">
            <Card className="flex flex-col gap-3 p-4 lg:p-5">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar src={customer.avatar} alt="" size={44} />
                <div className="min-w-[140px] flex-1">
                  <p className="truncate text-[14px] font-semibold">{customer.name}</p>
                  <p className="truncate text-[12px] text-gray">{booking.area} · {booking.date}<span className="hidden lg:inline"> · {booking.title}</span></p>
                </div>
                <StatusBadge tone={status.tone} className="hidden lg:inline-flex">{status.label}</StatusBadge>
                <Button asChild variant="outline" size="icon" className="border-line text-teal lg:w-auto lg:px-4 lg:text-navy">
                  <Link href={chatHref} aria-label="Chat with customer"><MessageCircle /><span className="hidden lg:inline">Chat</span></Link>
                </Button>
                <CallButton name={customer.name} phone={phone}><Button variant="flat" size="default" className="hidden lg:inline-flex"><Phone />Call</Button></CallButton>
              </div>
              <p className="text-[13px] leading-5 break-words">{booking.description}</p>
              <PhotoStrip photos={booking.photos} size={64} />
              <p className="flex flex-wrap gap-4 text-[12px] text-gray">
                <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />Preferred: {booking.date}</span>
                <span className="flex items-center gap-1.5"><Clock className="size-3.5" />{booking.time}</span>
                <span className="flex items-center gap-1.5"><MapPin className="size-3.5" />{booking.address}</span>
              </p>
              {booking.status === "requested" && <DeclineButton booking={booking} className="self-end" />}
            </Card>
            {recent.length > 0 && (
              <Card className="hidden flex-col gap-2.5 bg-canvas p-5 shadow-none lg:flex">
                <h2 className="text-[13px] font-bold">Recent messages</h2>
                {recent.map((m) => (
                  <div key={m.id} className={m.from === "provider" ? "self-end text-right" : "self-start"}>
                    <p className={m.from === "provider" ? "max-w-md rounded-[16px] bg-teal px-4 py-2.5 text-left text-[13px] text-white" : "max-w-md rounded-[16px] bg-white px-4 py-2.5 text-[13px] shadow-card"}>{m.text}</p>
                    <span className="text-[11px] text-subtle">{m.time}</span>
                  </div>
                ))}
              </Card>
            )}
          </div>
          {booking.status === "requested" ? (
            <QuoteForm key={booking.id} booking={booking} customerName={customer.name} />
          ) : (
            <div className="px-6 pb-6 lg:p-0">
              <Card className="flex flex-col gap-4 p-5">
                <div className="flex items-center gap-3">
                  <CircleCheck className="size-6 text-teal" />
                  <h2 className="text-[16px] font-bold">{booking.status === "quoted" ? "Quotation sent" : status.label}</h2>
                </div>
                {quote && (
                  <dl className="flex flex-col gap-2.5">
                    <Detail label="Quotation">{quote.id}</Detail>
                    <Detail label="Amount">{naira(quote.amount)}</Detail>
                    <Detail label="You receive">{naira(payoutOf(quote.amount))}</Detail>
                    <Detail label="Date">{quote.date} · {quote.time}</Detail>
                    <Detail label="Status">{quote.status === "sent" ? "Waiting for approval" : quote.status}</Detail>
                  </dl>
                )}
                <Button asChild variant="soft" size="lg"><Link href={booking.status === "quoted" ? chatHref : "/provider/jobs"}>{booking.status === "quoted" ? "Open chat" : "My jobs"}</Link></Button>
              </Card>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
