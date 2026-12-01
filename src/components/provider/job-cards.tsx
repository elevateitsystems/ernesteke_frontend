"use client";

import Link from "next/link";
import { CalendarDays, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/shared/dialogs";
import { Avatar, Card, StatusBadge } from "@/components/shared/ui";
import { naira } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { completeJob, declineRequest, startJob } from "@/store/actions";
import { useAppDispatch } from "@/store/hooks";
import { providerStatus, useCustomer } from "./data";

export function DeclineButton({ booking, size = "sm", className }: { booking: Booking; size?: "sm" | "xs"; className?: string }) {
  const dispatch = useAppDispatch();
  const customer = useCustomer(booking.customerId);
  return (
      <ConfirmDialog
        title="Decline this request?"
        description={`${customer.name} will need to choose another provider.`}
        confirmLabel="Decline"
        destructive
        onConfirm={() => {
          dispatch(declineRequest(booking.id));
          toast("Request declined.");
        }}
      >
        <Button variant="outline" size={size} className={className}>Decline</Button>
      </ConfirmDialog>
  );
}

export function RequestActions({ booking, size = "sm", stretch }: { booking: Booking; size?: "sm" | "xs"; stretch?: boolean }) {
  return (
    <div className="flex gap-2.5">
      <DeclineButton booking={booking} size={size} className={stretch ? "relative flex-1" : "relative"} />
      <Button asChild variant="flat" size={size} className={stretch ? "relative flex-1" : "relative"}>
        <Link href={`/provider/requests/${booking.id}`}>View &amp; quote</Link>
      </Button>
    </div>
  );
}

const photos = (n: number) => `${n} ${n === 1 ? "photo" : "photos"}`;

export function RequestCard({ booking }: { booking: Booking }) {
  const customer = useCustomer(booking.customerId);
  const status = providerStatus(booking);
  return (
    <Card className="flex h-full flex-col gap-3 p-4">
      <div className="flex items-center gap-3">
        <Avatar src={customer.avatar} alt="" size={40} />
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-[14px] font-semibold">{booking.title}</h3>
          <p className="truncate text-[12px] text-gray">{customer.name} · {booking.area}</p>
        </div>
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </div>
      <p className="flex gap-4 text-[12px] text-gray">
        <span className="flex items-center gap-1.5"><CalendarDays className="size-3.5" />{booking.date}</span>
        <span className="flex items-center gap-1.5"><ImageIcon className="size-3.5" />{photos(booking.photos.length)}</span>
      </p>
      <RequestActions booking={booking} stretch />
    </Card>
  );
}

/** One-line request used in the desktop dashboard. */
export function RequestRow({ booking }: { booking: Booking }) {
  const customer = useCustomer(booking.customerId);
  const status = providerStatus(booking);
  return (
    <li className="flex items-center gap-3 py-3.5">
      <Avatar src={customer.avatar} alt="" size={42} />
      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[13px] font-semibold">{booking.title}</h3>
        <p className="truncate text-[12px] text-gray">{customer.name} · {booking.area}</p>
        <p className="flex gap-3 text-[11px] text-gray">
          <span className="flex items-center gap-1"><CalendarDays className="size-3" />{booking.date}</span>
          <span className="flex items-center gap-1"><ImageIcon className="size-3" />{photos(booking.photos.length)}</span>
        </p>
      </div>
      <StatusBadge tone={status.tone} className="hidden xl:inline-flex">{status.label}</StatusBadge>
      <RequestActions booking={booking} size="xs" />
    </li>
  );
}

export function JobAction({ booking }: { booking: Booking }) {
  const dispatch = useAppDispatch();
  switch (booking.status) {
    case "in_progress":
      return (
        <ConfirmDialog
          title="Mark this job as done?"
          description="The customer will be asked to pay the approved quotation."
          confirmLabel="Mark as done"
          onConfirm={() => {
            dispatch(completeJob(booking.id));
            toast.success("Job marked as done. Waiting for payment.");
          }}
        >
          <Button variant="flat" size="sm">Mark as done</Button>
        </ConfirmDialog>
      );
    case "scheduled":
      return (
        <Button variant="outline" size="sm" onClick={() => { dispatch(startJob(booking.id)); toast.success("Job started."); }}>
          Start job
        </Button>
      );
    case "awaiting_payment":
      return <span className="text-[12px] text-gray">Customer to pay</span>;
    case "requested":
      return <Button asChild variant="flat" size="sm"><Link href={`/provider/requests/${booking.id}`}>View &amp; quote</Link></Button>;
    case "quoted":
      return <span className="text-[12px] text-gray">Waiting for approval</span>;
    case "completed":
      return <span className="text-[12px] font-semibold text-teal-700">Paid</span>;
    default:
      return <span className="text-[12px] text-gray">Closed</span>;
  }
}

export function JobCard({ booking }: { booking: Booking }) {
  const customer = useCustomer(booking.customerId);
  const status = providerStatus(booking);
  return (
    <Card className="flex h-full flex-col p-4">
      <div className="flex items-center gap-3">
        <Avatar src={customer.avatar} alt="" size={44} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="truncate text-[14px] font-semibold">{booking.title}</h3>
            <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
          </div>
          <p className="truncate text-[12px] text-gray">{customer.name} · {booking.area}{booking.amount ? ` · ${naira(booking.amount)}` : ""}</p>
        </div>
      </div>
      <div className="mt-3 flex min-h-12 items-end justify-between gap-3 border-t border-line pt-3">
        <span className="flex h-9 items-center gap-1.5 text-[12px] text-gray"><CalendarDays className="size-3.5" />{booking.date} · {booking.time}</span>
        <span className="flex h-9 items-center"><JobAction booking={booking} /></span>
      </div>
    </Card>
  );
}
