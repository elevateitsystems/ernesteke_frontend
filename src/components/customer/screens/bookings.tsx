"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { ArrowDownUp, CalendarDays, CalendarX, Check, EllipsisVertical, MessageCircle, Phone, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { bookingNumber, isActive, statusMeta, visibleTo } from "@/components/shared/booking-status";
import { UnderlineTabs } from "@/components/shared/controls";
import { CallButton, ConfirmDialog } from "@/components/shared/dialogs";
import { BottomBar, PageHeader } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { Avatar, Card, Detail, EmptyState, Photo, Rating, StatusBadge } from "@/components/shared/ui";
import { Timeline, type Step } from "@/components/shared/timeline";
import { DEMO_CUSTOMER_ID, DEMO_PROVIDER_ID } from "@/data/seed";
import { naira } from "@/lib/format";
import type { Booking } from "@/lib/types";
import { completeJob, startJob } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useProvider } from "../service-cards";

type Tab = "active" | "completed" | "cancelled";
const inTab: Record<Tab, (b: Booking) => boolean> = {
  active: isActive,
  completed: (b) => b.status === "completed",
  cancelled: (b) => b.status === "cancelled" || b.status === "declined",
};
const tabOf = (b: Booking): Tab => (isActive(b) ? "active" : b.status === "completed" ? "completed" : "cancelled");

function useMyBookings() {
  const all = useAppSelector((s) => s.bookings.items);
  return all.filter(visibleTo("customer")).filter((b) => b.customerId === DEMO_CUSTOMER_ID);
}

function nextStep(b: Booking): { label: string; href: string } | null {
  switch (b.status) {
    case "requested": return { label: "Open chat", href: `/messages/${b.providerId}` };
    case "quoted": return { label: "Review quote", href: `/quotations/${b.quoteId}` };
    case "scheduled":
    case "in_progress": return { label: "Track", href: `/bookings/${b.id}` };
    case "awaiting_payment": return { label: "Pay now", href: `/bookings/${b.id}/pay` };
    case "completed": return b.rated ? null : { label: "Rate", href: `/bookings/${b.id}/review` };
    default: return null;
  }
}

function MobileRow({ booking }: { booking: Booking }) {
  const provider = useProvider(booking.providerId);
  const status = statusMeta(booking.status);
  const action = nextStep(booking);
  return (
    <Card className="relative p-3.5">
      <div className="flex gap-3">
        <div className="relative size-14 shrink-0 overflow-hidden rounded-[14px]"><Photo src={booking.image} alt="" sizes="56px" /></div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h2 className="truncate text-[14px] font-semibold">
              <Link href={`/bookings/${booking.id}`} className="after:absolute after:inset-0">{booking.title}</Link>
            </h2>
            <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
          </div>
          <p className="mt-1 truncate text-[12px] text-gray">{provider?.name} · {bookingNumber(booking.id)}</p>
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3 text-[12px]">
        <span className="flex items-center gap-1.5 text-gray">
          <CalendarDays className="size-3.5" />
          {booking.status === "requested" ? `Requested ${booking.requestedAt.split(" · ")[0]}` : `${booking.date} · ${booking.time}`}
        </span>
        {action ? (
          <Link href={action.href} className="relative font-bold text-teal">{action.label} →</Link>
        ) : (
          <span className="text-[14px] font-bold">{booking.amount ? naira(booking.amount) : "—"}</span>
        )}
      </div>
    </Card>
  );
}

function SideRow({ booking, selected }: { booking: Booking; selected: boolean }) {
  const provider = useProvider(booking.providerId);
  const status = statusMeta(booking.status);
  const compact = !isActive(booking);
  return (
    <Link
      href={`/bookings/${booking.id}`}
      scroll={false}
      aria-current={selected ? "page" : undefined}
      className={cn("flex items-center gap-3 rounded-[18px] border bg-white p-3 outline-none focus-visible:ring-4 focus-visible:ring-teal/30", selected ? "border-teal" : "border-transparent shadow-card hover:border-teal-200")}
    >
      <span className="relative size-11 shrink-0 overflow-hidden rounded-[12px]"><Photo src={booking.image} alt="" sizes="44px" /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold">{booking.title}</span>
        <span className="block truncate text-[11px] text-gray">{provider?.name} · {booking.date}</span>
        {!compact && <StatusBadge tone={status.tone} className="mt-1.5">{status.label}</StatusBadge>}
      </span>
      {compact && <StatusBadge tone={status.tone} dot={false}>{status.label}</StatusBadge>}
    </Link>
  );
}

function steps(b: Booking): Step[] {
  const price = b.amount ? ` · ${naira(b.amount)}` : "";
  const order: Booking["status"][] = ["requested", "quoted", "scheduled", "in_progress", "awaiting_payment", "completed"];
  const at = order.indexOf(b.status);
  const state = (done: boolean, current: boolean): Step["state"] => (done ? "done" : current ? "current" : "todo");
  if (b.status === "cancelled" || b.status === "declined") {
    return [
      { title: "Request sent", detail: b.requestedAt, state: "done" },
      { title: b.status === "cancelled" ? "Booking cancelled" : "Quotation declined", detail: b.cancelReason, state: "current" },
    ];
  }
  return [
    { title: "Request sent", detail: b.requestedAt, state: "done" },
    {
      title: at >= 2 ? "Quotation accepted" : at === 1 ? "Quotation received" : "Waiting for quotation",
      detail: at >= 2 ? `${b.acceptedAt ?? ""}${price}` : at === 1 ? `Review and accept${price}` : "The provider will reply in chat",
      state: state(at >= 2, at < 2),
    },
    { title: "Provider on the way", detail: b.onTheWayAt ?? `Expected ${b.date} · ${b.time}`, state: state(at >= 3, at === 2) },
    { title: "Job in progress", detail: b.startedAt ? `Started ${b.startedAt}` : "Not started yet", state: state(at >= 4, at === 3) },
    {
      title: b.status === "completed" ? "Completed and paid" : "Confirm completion & pay",
      detail: b.paidAt ?? "After you check the work",
      state: state(at === 5, at === 4),
    },
  ];
}

function PrimaryAction({ booking }: { booking: Booking }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const link = (href: string, label: React.ReactNode) => (
    <Button asChild size="xl" className="w-full"><Link href={href}>{label}</Link></Button>
  );
  switch (booking.status) {
    case "requested":
      return link(`/messages/${booking.providerId}`, <><MessageCircle />Open chat</>);
    case "quoted":
      return link(`/quotations/${booking.quoteId}`, "Review quotation");
    case "scheduled":
      if (booking.providerId === DEMO_PROVIDER_ID) {
        return link("/provider/jobs", "Demo: start it in the provider app");
      }
      return (
        <Button size="xl" variant="soft" className="w-full" onClick={() => { dispatch(startJob(booking.id)); toast.success("The provider has started the job."); }}>
          Demo: provider starts the job
        </Button>
      );
    case "in_progress":
      return (
        <ConfirmDialog
          title="Is the job done?"
          description="Only confirm once you're happy with the work. Payment comes next."
          confirmLabel="Yes, confirm"
          onConfirm={() => { dispatch(completeJob(booking.id)); router.push(`/bookings/${booking.id}/pay`); }}
        >
          <Button size="xl" className="w-full"><Check />Confirm job completed</Button>
        </ConfirmDialog>
      );
    case "awaiting_payment":
      return link(`/bookings/${booking.id}/pay`, `Pay ${naira(booking.amount ?? 0)}`);
    case "completed":
      return booking.rated ? link("/services", "Book again") : link(`/bookings/${booking.id}/review`, <><Star />Rate your service</>);
    default:
      return link("/services", "Find another cleaner");
  }
}

const CAPTIONS: Partial<Record<Booking["status"], string>> = {
  in_progress: "Only confirm once you are happy with the work.",
  awaiting_payment: "You confirmed the work. Pay to close the booking.",
  scheduled: "You can confirm completion once the job has started.",
};

const cancellable = (b: Booking) => ["requested", "quoted", "scheduled"].includes(b.status);

function BookingLinks({ booking, className }: { booking: Booking; className?: string }) {
  if (!isActive(booking) && booking.status !== "completed") return null;
  return (
    <div className={cn("flex items-center gap-5 text-[13px] font-semibold", className)}>
      {cancellable(booking) || booking.status === "in_progress" ? (
        <Link href={`/bookings/${booking.id}/help?tab=cancel`} className="text-danger hover:underline">Cancel booking</Link>
      ) : null}
      <Link href={`/bookings/${booking.id}/help`} className="text-gray hover:text-navy">Report a problem</Link>
    </div>
  );
}

function ProviderStrip({ booking, className }: { booking: Booking; className?: string }) {
  const provider = useProvider(booking.providerId);
  if (!provider) return null;
  return (
    <div className={cn("flex items-center gap-3 p-3.5", className)}>
      <Avatar src={provider.avatar} alt="" size={44} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">{provider.name}</p>
        <p className="flex items-center gap-1 text-[12px] text-gray"><Rating value={provider.rating} className="text-[12px]" />· Your provider</p>
      </div>
      <Button asChild variant="outline" size="icon" className="border-line text-teal">
        <Link href={`/messages/${provider.id}`} aria-label={`Chat with ${provider.name}`}><MessageCircle /></Link>
      </Button>
      <CallButton name={provider.name} phone={provider.phone}>
        <Button variant="flat" size="icon" aria-label={`Call ${provider.name}`}><Phone /></Button>
      </CallButton>
    </div>
  );
}

function MobileDetail({ booking }: { booking: Booking }) {
  const status = statusMeta(booking.status);
  return (
    <div className="flex flex-1 flex-col lg:hidden">
      <PageHeader
        title={`Booking ${booking.id}`}
        back="/bookings"
        right={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" className="border-line" aria-label="Booking options"><EllipsisVertical /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              {booking.quoteId && <DropdownMenuItem asChild><Link href={`/quotations/${booking.quoteId}`}>View quotation</Link></DropdownMenuItem>}
              <DropdownMenuItem asChild><Link href={`/messages/${booking.providerId}`}>Message provider</Link></DropdownMenuItem>
              <DropdownMenuItem asChild><Link href={`/bookings/${booking.id}/help`}>Get help</Link></DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />
      <div className="flex flex-col gap-3.5 px-6 pt-1 pb-6">
        <Card className="flex gap-3 p-3.5">
          <div className="relative size-[60px] shrink-0 overflow-hidden rounded-[14px]"><Photo src={booking.image} alt="" sizes="60px" /></div>
          <div className="min-w-0">
            <h2 className="truncate text-[15px] font-semibold">{booking.title}</h2>
            <p className="truncate text-[12px] text-gray">{booking.date} · {booking.area}</p>
            <StatusBadge tone={status.tone} className="mt-1.5">{status.label}</StatusBadge>
          </div>
        </Card>
        <Card className="p-4"><Timeline steps={steps(booking)} /></Card>
        <Card><ProviderStrip booking={booking} /></Card>
        <BookingLinks booking={booking} className="justify-center pt-1" />
      </div>
      <BottomBar>
        <PrimaryAction booking={booking} />
        {CAPTIONS[booking.status] && <p className="pt-2.5 text-center text-[11px] text-gray">{CAPTIONS[booking.status]}</p>}
      </BottomBar>
    </div>
  );
}

function DesktopDetail({ booking }: { booking: Booking }) {
  const status = statusMeta(booking.status);
  return (
    <Card className="rounded-[24px] p-6">
      <div className="flex items-center gap-4">
        <div className="relative size-16 shrink-0 overflow-hidden rounded-[16px]"><Photo src={booking.image} alt="" sizes="64px" /></div>
        <div className="min-w-0 flex-1">
          <p className="text-[12px] text-gray">{booking.id}</p>
          <h2 className="text-[20px] leading-7 font-bold">{booking.title}</h2>
          <p className="text-[12px] text-gray">{booking.date} · {booking.address}</p>
        </div>
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </div>
      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div>
          <h3 className="mb-3 text-[13px] font-semibold">Progress</h3>
          <Timeline steps={steps(booking)} />
        </div>
        <div className="flex flex-col gap-3">
          <ProviderStrip booking={booking} className="rounded-[16px] bg-offwhite" />
          <dl className="flex flex-col gap-3 rounded-[16px] bg-offwhite p-4">
            <Detail label="Quotation">
              {booking.quoteId ? <Link href={`/quotations/${booking.quoteId}`} className="text-teal hover:underline">{booking.quoteId}</Link> : "Not sent yet"}
            </Detail>
            <Detail label="Approved amount">{booking.amount && !["requested", "quoted"].includes(booking.status) ? naira(booking.amount) : "—"}</Detail>
            <Detail label="Payment">{booking.paidAt ? "Paid" : booking.status === "awaiting_payment" ? "Due now" : isActive(booking) ? "After completion" : "None"}</Detail>
          </dl>
        </div>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-5">
        <BookingLinks booking={booking} />
        <div className="ml-auto min-w-[240px]"><PrimaryAction booking={booking} /></div>
      </div>
    </Card>
  );
}

export function BookingsScreen({ bookingId }: { bookingId?: string }) {
  const router = useRouter();
  const mine = useMyBookings();
  const requested = mine.find((b) => b.id === bookingId);
  const [chosenTab, setTab] = useState<Tab>(requested ? tabOf(requested) : "active");
  const [oldestFirst, setOldest] = useState(false);
  // Follow the open booking if an action moves it to another tab.
  const tab = requested ? tabOf(requested) : chosenTab;

  if (bookingId && !requested) return <Missing what="Booking" href="/bookings" action="My bookings" />;

  const list = mine
    .filter(inTab[tab])
    .sort((a, b) => (oldestFirst ? 1 : -1) * a.id.localeCompare(b.id));
  const selected = requested ?? list[0];
  const recent = tab === "active" ? mine.filter(inTab.completed).slice(0, 2) : [];
  const options = (["active", "completed", "cancelled"] as const).map((value) => ({
    value,
    label: `${value[0].toUpperCase()}${value.slice(1)} (${mine.filter(inTab[value]).length})`,
  }));
  const changeTab = (next: Tab) => {
    setTab(next);
    if (bookingId) router.push("/bookings", { scroll: false });
  };
  const empty = (
    <EmptyState icon={CalendarX} title={`No ${tab} bookings`} body="Bookings appear here once you request a quote.">
      <Button asChild variant="soft"><Link href="/services">Browse services</Link></Button>
    </EmptyState>
  );

  return (
    <>
      {bookingId && selected ? (
        <MobileDetail booking={selected} />
      ) : (
        <div className="flex flex-col pb-6 lg:hidden">
          <PageHeader
            title="My bookings"
            back={false}
            right={
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="border-line" aria-label="Sort bookings"><ArrowDownUp /></Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuRadioGroup value={oldestFirst ? "old" : "new"} onValueChange={(v) => setOldest(v === "old")}>
                    <DropdownMenuRadioItem value="new">Newest first</DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="old">Oldest first</DropdownMenuRadioItem>
                  </DropdownMenuRadioGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            }
          />
          <UnderlineTabs label="Booking status" options={options} value={tab} onChange={changeTab} className="mx-6" />
          {list.length ? (
            <ul className="flex flex-col gap-3 px-6 pt-4">{list.map((b) => <li key={b.id}><MobileRow booking={b} /></li>)}</ul>
          ) : empty}
        </div>
      )}

      <div className="mx-auto hidden w-full max-w-[1248px] px-6 pt-8 pb-16 lg:block">
        <div className="flex items-end justify-between gap-4">
          <h1 className="text-[32px] leading-10 font-extrabold tracking-[-0.64px]">My bookings</h1>
          <UnderlineTabs label="Booking status" options={options} value={tab} onChange={changeTab} />
        </div>
        <div className="mt-6 grid grid-cols-[300px_minmax(0,1fr)] items-start gap-6 xl:grid-cols-[360px_minmax(0,1fr)]">
          <div className="flex flex-col gap-3">
            {list.map((b) => <SideRow key={b.id} booking={b} selected={b.id === selected?.id} />)}
            {recent.length > 0 && (
              <>
                <p className="mt-2 text-[11px] font-semibold tracking-[0.88px] text-gray uppercase">Recently completed</p>
                {recent.map((b) => <SideRow key={b.id} booking={b} selected={false} />)}
              </>
            )}
          </div>
          {selected ? <DesktopDetail booking={selected} /> : <Card>{empty}</Card>}
        </div>
      </div>
    </>
  );
}
