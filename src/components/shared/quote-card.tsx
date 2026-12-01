"use client";

import Link from "next/link";
import { CalendarDays, FileCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { naira } from "@/lib/format";
import { acceptQuote } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { StatusBadge } from "./ui";

/** "Official quotation" card shown in chat. Customers can accept it in place. */
export function QuoteCard({ quoteId, side }: { quoteId: string; side: "customer" | "provider" }) {
  const dispatch = useAppDispatch();
  const quote = useAppSelector((s) => s.bookings.quotes.find((q) => q.id === quoteId));
  if (!quote) return null;
  const open = quote.status === "sent";

  return (
    <article className="w-[260px] overflow-hidden rounded-[20px] bg-white shadow-card" aria-label={`Official quotation ${quote.id}`}>
      <header className="flex items-center gap-2.5 bg-navy-gradient px-3.5 py-3 text-white">
        <span className="flex size-8 items-center justify-center rounded-[10px] bg-white/10">
          <FileCheck className="size-4" />
        </span>
        <span>
          <span className="block text-[13px] leading-[18px] font-semibold">Official quotation</span>
          <span className="block text-[11px] leading-[14px] text-white/65">{quote.id} · Valid {quote.validFor}</span>
        </span>
      </header>
      <div className="flex flex-col gap-2 p-3.5">
        <p className="text-[12px] text-gray">{quote.summary}</p>
        <p className="text-[24px] leading-8 font-extrabold tracking-[-0.4px]">{naira(quote.amount)}</p>
        <p className="flex items-center gap-1.5 text-[12px] text-gray">
          <CalendarDays className="size-3.5" />
          {quote.date} · {quote.time}
        </p>
        {!open && (
          <StatusBadge tone={quote.status === "accepted" ? "success" : "neutral"} className="mt-1">
            {quote.status === "accepted" ? "Accepted" : "Declined"}
          </StatusBadge>
        )}
        {side === "customer" && (
          <div className="mt-1 flex gap-2">
            <Button asChild variant="outline" size="sm" className="flex-1">
              <Link href={`/quotations/${quote.id}`}>Details</Link>
            </Button>
            {open && (
              <Button
                variant="flat"
                size="sm"
                className="flex-1"
                onClick={() => {
                  dispatch(acceptQuote(quote.id));
                  toast.success("Quote accepted. Your booking is scheduled.");
                }}
              >
                Accept
              </Button>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
