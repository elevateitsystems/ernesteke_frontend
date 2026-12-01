"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Check, Download, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/dialogs";
import { BottomBar, PageHeader } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { Avatar, Card, Note, StatusBadge, type Tone } from "@/components/shared/ui";
import { downloadText } from "@/lib/download";
import { firstName, naira } from "@/lib/format";
import { acceptQuote, declineQuote } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useProvider } from "../service-cards";

export function QuotationScreen({ quoteId }: { quoteId: string }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const quote = useAppSelector((s) => s.bookings.quotes.find((q) => q.id === quoteId));
  const booking = useAppSelector((s) => s.bookings.items.find((b) => b.id === quote?.bookingId));
  const provider = useProvider(booking?.providerId ?? "");
  if (!quote || !booking || !provider) return <Missing what="Quotation" href="/bookings" action="My bookings" />;

  const open = quote.status === "sent";
  const badge: { tone: Tone; label: string } =
    quote.status === "sent"
      ? { tone: "warning", label: "Awaiting your approval" }
      : quote.status === "accepted"
        ? { tone: "success", label: "Accepted" }
        : { tone: "neutral", label: "Declined" };
  const rows = [
    ["Service", booking.title],
    ["Scope", quote.scope],
    ["Date", `${quote.date} · ${quote.time}`],
    ["Address", booking.address],
    ["Supplies", quote.supplies],
  ];

  const download = () =>
    downloadText(
      `${quote.id}.txt`,
      [`Alihome official quotation (demo)`, quote.id, `Provider: ${provider.name}`, `Amount: ${naira(quote.amount)}`, ...rows.map(([k, v]) => `${k}: ${v}`), `Note: ${quote.note}`].join("\n"),
    );

  const actions = open ? (
    <div className="flex gap-3">
      <ConfirmDialog
        title="Decline this quotation?"
        description={`${provider.name} will be told you're not going ahead.`}
        confirmLabel="Decline quote"
        destructive
        onConfirm={() => {
          dispatch(declineQuote(quote.id));
          toast("Quotation declined.");
          router.push("/bookings");
        }}
      >
        <Button variant="outline" size="xl" className="flex-1 shadow-cta lg:shadow-none">Decline</Button>
      </ConfirmDialog>
      <Button
        size="xl"
        className="flex-1"
        onClick={() => {
          dispatch(acceptQuote(quote.id));
          toast.success("Quote accepted. Your booking is scheduled.");
          router.push(`/bookings/${booking.id}`);
        }}
      >
        <Check />Accept quote
      </Button>
    </div>
  ) : (
    <Button asChild size="xl" className="w-full">
      <Link href={`/bookings/${booking.id}`}>View booking</Link>
    </Button>
  );

  return (
    <div className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-[600px] lg:py-8">
      <PageHeader
        title="Quotation"
        back={`/messages/${provider.id}`}
        right={<Button variant="outline" size="icon" className="border-line" aria-label="Download quotation" onClick={download}><Download /></Button>}
      />
      <div className="flex flex-col gap-4 px-6 pt-2 pb-6">
        <div className="relative overflow-hidden rounded-[24px] bg-navy-gradient p-5 text-white">
          <div aria-hidden className="absolute -top-16 -right-10 size-52 rounded-full bg-teal/30 blur-3xl" />
          <div className="relative flex items-center justify-between gap-2">
            <span className="text-[12px] text-white/65">{quote.id}</span>
            <StatusBadge tone={badge.tone}>{badge.label}</StatusBadge>
          </div>
          <p className="relative mt-5 text-[13px] text-white/65">Quoted amount</p>
          <p className="relative text-[34px] leading-[42px] font-extrabold tracking-[-0.7px]">{naira(quote.amount)}</p>
          <div className="relative mt-4 flex items-center gap-2.5">
            <Avatar src={provider.avatar} alt="" size={32} />
            <span className="text-[13px] font-semibold">{provider.name}</span>
            <BadgeCheck className="size-4 fill-teal text-navy" />
            {open && <span className="ml-auto text-[12px] text-white/65">Valid {quote.validFor}</span>}
          </div>
        </div>
        <Card className="p-4">
          <dl className="grid grid-cols-[88px_minmax(0,1fr)] gap-x-3 gap-y-3 text-[13px] leading-[18px]">
            {rows.map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="text-gray">{k}</dt>
                <dd className="font-semibold break-words">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>
        {quote.note && (
          <Card className="p-4">
            <h2 className="text-[13px] font-semibold">Note from provider</h2>
            <p className="mt-1.5 text-[13px] leading-5 break-words text-gray">{quote.note}</p>
          </Card>
        )}
        <Note icon={ShieldCheck}>
          {open
            ? "Nothing is charged now. You pay through Paystack only after you confirm the job is done."
            : quote.status === "accepted"
              ? "You accepted this quotation. Payment is due after you confirm the job is done."
              : `This quotation was declined. You can ask ${firstName(provider.name)} for a new one.`}
        </Note>
        <div className="hidden lg:block">{actions}</div>
      </div>
      <BottomBar className="lg:hidden">{actions}</BottomBar>
    </div>
  );
}
