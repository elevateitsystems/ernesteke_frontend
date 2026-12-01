"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Landmark, CreditCard, Hash, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Chip } from "@/components/shared/controls";
import { BottomBar, PageHeader } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { Card, Detail, Note } from "@/components/shared/ui";
import { firstName, naira } from "@/lib/format";
import { payBooking } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useProvider } from "../service-cards";

const METHODS = [
  { value: "card", label: "Card", icon: CreditCard },
  { value: "transfer", label: "Transfer", icon: Landmark },
  { value: "ussd", label: "USSD", icon: Hash },
];

export function PaymentScreen({ bookingId }: { bookingId: string }) {
  const dispatch = useAppDispatch();
  const booking = useAppSelector((s) => s.bookings.items.find((b) => b.id === bookingId));
  const provider = useProvider(booking?.providerId ?? "");
  const reference = useAppSelector((s) => s.finance.payments.find((p) => p.bookingId === bookingId)?.reference);
  const [method, setMethod] = useState("card");
  const [paying, setPaying] = useState(false);
  if (!booking || !provider) return <Missing what="Booking" href="/bookings" action="My bookings" />;

  const paid = booking.status === "completed";
  const due = booking.status === "awaiting_payment";
  const amount = booking.amount ?? 0;

  function pay() {
    setPaying(true);
    // Stands in for the Paystack checkout; no card details are collected.
    setTimeout(() => {
      dispatch(payBooking(bookingId));
      setPaying(false);
      toast.success(`Demo payment of ${naira(amount)} recorded.`);
    }, 1400);
  }

  const heading = paid ? "Payment complete" : due ? "Job completed" : "Payment not due yet";
  const sub = paid
    ? `Paid ${booking.paidAt ?? ""}. Thank you for booking with Alihome.`
    : due
      ? `The work was confirmed${booking.completedAt ? ` on ${booking.completedAt.replace(" · ", ", ")}` : ""}. Pay the approved quotation to close the booking.`
      : "You pay after the job is done and you've confirmed it.";

  const button = due ? (
    <Button size="xl" className="w-full" disabled={paying} onClick={pay}>
      {paying ? <><Loader2 className="animate-spin" />Processing…</> : <><Lock />Pay {naira(amount)} with Paystack</>}
    </Button>
  ) : paid && !booking.rated ? (
    <Button asChild size="xl" className="w-full"><Link href={`/bookings/${booking.id}/review`}>Rate {firstName(provider.name)}</Link></Button>
  ) : (
    <Button asChild size="xl" className="w-full"><Link href={`/bookings/${booking.id}`}>Back to booking</Link></Button>
  );
  const secured = <p className="pt-2.5 text-center text-[11px] text-gray">Demo checkout · no money is taken · <strong className="text-navy">paystack</strong></p>;

  return (
    <div className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-[880px] lg:px-6 lg:pt-8 lg:pb-16">
      <PageHeader title="Payment" back={`/bookings/${bookingId}`} className="lg:hidden" />
      <div className="mb-4 hidden lg:block">
        <Breadcrumbs items={[{ label: "My bookings", href: "/bookings" }, { label: booking.id, href: `/bookings/${booking.id}` }, { label: "Payment" }]} />
      </div>
      <div className="flex flex-col gap-4 px-6 pt-2 pb-6 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-6 lg:p-0">
        <div className="flex flex-col gap-4 lg:rounded-[24px] lg:bg-white lg:p-6 lg:shadow-card">
          <div className="flex flex-col items-center gap-2 text-center lg:flex-row lg:items-start lg:text-left" aria-live="polite">
            <span className="flex size-[72px] shrink-0 items-center justify-center rounded-full bg-teal-50 text-teal lg:size-12">
              <Check className="size-8 lg:size-6" />
            </span>
            <div>
              <h1 className="text-[20px] leading-7 font-bold">{heading}</h1>
              <p className="mx-auto max-w-[300px] text-[12px] leading-[18px] text-gray lg:mx-0 lg:max-w-none">{sub}</p>
            </div>
          </div>
          <Card className="p-4 lg:rounded-none lg:p-0 lg:shadow-none">
            <dl className="flex flex-col gap-3">
              <Detail label="Service">{booking.title}</Detail>
              <Detail label="Provider">{provider.name}</Detail>
              {booking.quoteId && <Detail label="Quotation">{booking.quoteId}</Detail>}
              <Detail label="Booking">{booking.id}</Detail>
              <Detail label="Address">{booking.address}</Detail>
              {paid && reference && <Detail label="Reference">{reference}</Detail>}
              <div className="flex items-center justify-between border-t border-line pt-3">
                <dt className="text-[13px] font-semibold">{paid ? "Total paid" : "Total to pay"}</dt>
                <dd className="text-[24px] leading-8 font-extrabold tracking-[-0.4px]">{amount ? naira(amount) : "—"}</dd>
              </div>
            </dl>
          </Card>
        </div>
        <div className="flex flex-col gap-3 lg:rounded-[24px] lg:bg-white lg:p-5 lg:shadow-card">
          {due && (
            <>
              <h2 className="text-[13px] font-semibold">Pay with</h2>
              <div className="flex items-center gap-3 rounded-[16px] border border-teal bg-white p-3.5 shadow-focus">
                <span className="flex size-10 items-center justify-center rounded-[10px] bg-[#0ba4db] text-[14px] font-extrabold text-white">ps</span>
                <span className="flex-1">
                  <span className="block text-[13px] font-semibold">Paystack</span>
                  <span className="block text-[12px] text-gray">Card, bank transfer or USSD</span>
                </span>
                <span className="size-5 rounded-full border-[6px] border-teal" aria-label="Selected" />
              </div>
              <div className="flex gap-2">
                {METHODS.map((m) => (
                  <Chip key={m.value} selected={method === m.value} tone="teal" onClick={() => setMethod(m.value)} className="flex-1 justify-center px-2">
                    <m.icon className="size-3.5" />{m.label}
                  </Chip>
                ))}
              </div>
              <Note icon={Lock}>Payments are processed securely by Paystack. Alihome never stores your card details. This demo takes no payment.</Note>
            </>
          )}
          <div className="hidden lg:block">{button}{due && secured}</div>
        </div>
      </div>
      <BottomBar className="lg:hidden">{button}{due && secured}</BottomBar>
    </div>
  );
}
