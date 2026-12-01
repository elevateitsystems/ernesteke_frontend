"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Check, Eye, EyeOff, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Chip, UnderlineTabs } from "@/components/shared/controls";
import { ConfirmDialog } from "@/components/shared/dialogs";
import { FormField } from "@/components/shared/form";
import { Avatar, Card, Detail, Photo, Stars, StatusBadge, type Tone } from "@/components/shared/ui";
import { clockTime, naira, uid } from "@/lib/format";
import { noteSchema } from "@/lib/schemas";
import type { Complaint, ComplaintStatus, Review } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { marketplaceActions } from "@/store/slices/marketplace";
import { supportActions } from "@/store/slices/support";
import { ADMIN } from "@/data/seed";
import { useAllBookings, useCustomerLookup, useProviderLookup } from "../data";
import { AdminPage, DetailPanel, EmptyRow, rowButton, Table, useWide } from "../ui";

const STATUS: Record<ComplaintStatus, { label: string; tone: Tone }> = {
  open: { label: "Open", tone: "danger" },
  investigating: { label: "Investigating", tone: "warning" },
  refund_recorded: { label: "Refund recorded", tone: "info" },
  resolved: { label: "Resolved", tone: "neutral" },
};

function Panel({ complaint }: { complaint: Complaint }) {
  const dispatch = useAppDispatch();
  const { control, handleSubmit, reset } = useForm<z.infer<typeof noteSchema>>({ resolver: zodResolver(noteSchema), defaultValues: { note: "" } });
  const status = STATUS[complaint.status];
  const addNote = (text: string) =>
    dispatch(supportActions.addComplaintNote({ id: complaint.id, note: { id: uid("note"), by: ADMIN.name, at: `Today, ${clockTime()}`, text } }));
  const setStatus = (next: ComplaintStatus) => {
    dispatch(supportActions.setComplaintStatus({ id: complaint.id, status: next }));
    toast.success(`${complaint.id} marked ${STATUS[next].label.toLowerCase()}.`);
  };

  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-[16px] font-bold">{complaint.id}</h2>
        <StatusBadge tone={status.tone} className="mr-8 xl:mr-0">{status.label}</StatusBadge>
      </div>
      <dl className="flex flex-col gap-3">
        <Detail label="Booking">{complaint.bookingId}{complaint.amount ? ` · ${naira(complaint.amount)}` : ""}</Detail>
        <Detail label="Reason">{complaint.reason}</Detail>
      </dl>
      <p className="text-[13px] leading-5 break-words text-ink">“{complaint.details}”</p>
      {complaint.photo && <span className="relative block size-16 overflow-hidden rounded-[10px]"><Photo src={complaint.photo} alt="Evidence photo" sizes="64px" /></span>}
      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-semibold" id="complaint-status">Status</span>
        <Select value={complaint.status} onValueChange={(v) => setStatus(v as ComplaintStatus)}>
          <SelectTrigger aria-labelledby="complaint-status" className="h-11"><SelectValue /></SelectTrigger>
          <SelectContent position="popper">
            {(Object.keys(STATUS) as ComplaintStatus[]).map((s) => <SelectItem key={s} value={s}><StatusBadge tone={STATUS[s].tone}>{STATUS[s].label}</StatusBadge></SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <h3 className="text-[13px] font-semibold">Notes</h3>
      <ul className="flex flex-col gap-2">
        {complaint.notes.map((n) => (
          <li key={n.id} className="rounded-[12px] bg-offwhite p-3">
            <span className="flex justify-between gap-2 text-[11px]"><strong>{n.by}</strong><span className="text-subtle">{n.at}</span></span>
            <p className="text-[12px] leading-[18px] break-words">{n.text}</p>
          </li>
        ))}
        {!complaint.notes.length && <li className="text-[12px] text-gray">No notes yet.</li>}
      </ul>
      <form noValidate onSubmit={handleSubmit((v) => { addNote(v.note); reset(); })} className="flex items-start gap-2">
        <FormField control={control} name="note" className="min-w-0 flex-1">
          {(f) => <Input {...f} aria-label="Add a note" placeholder="Add a note…" maxLength={300} className="h-11 text-[13px]" />}
        </FormField>
        <Button type="submit" variant="soft" size="lg">Add</Button>
      </form>
      <div className="flex gap-2.5 pt-2">
        <ConfirmDialog
          title="Record a refund?"
          description="This only records that a refund was made in Paystack. No money moves."
          confirmLabel="Record refund"
          onConfirm={() => { addNote(`Refund${complaint.amount ? ` of ${naira(complaint.amount)}` : ""} recorded.`); setStatus("refund_recorded"); }}
        >
          <Button variant="outline" size="lg" className="flex-1" disabled={complaint.status === "refund_recorded" || complaint.status === "resolved"}><ReceiptText />Record refund</Button>
        </ConfirmDialog>
        <Button variant="flat" size="lg" className="flex-1" disabled={complaint.status === "resolved"} onClick={() => setStatus("resolved")}><Check />Resolve</Button>
      </div>
      <p className="text-center text-[11px] text-gray">Refunds are processed in the Paystack dashboard, then recorded here.</p>
    </>
  );
}

function ReviewRow({ review }: { review: Review }) {
  const dispatch = useAppDispatch();
  const provider = useProviderLookup()(review.providerId);
  return (
    <li className="flex items-center gap-3 py-3">
      <Avatar src={review.authorAvatar} alt="" size={34} />
      <div className={review.hidden ? "min-w-0 flex-1 opacity-50" : "min-w-0 flex-1"}>
        <p className="text-[13px] font-semibold">{review.author} → {provider?.name}</p>
        <Stars value={review.rating} />
        <p className="text-[12px] break-words text-gray">{review.text}</p>
      </div>
      {review.flagged && <StatusBadge tone="danger">Flagged</StatusBadge>}
      {review.hidden && <StatusBadge>Hidden</StatusBadge>}
      <Button
        variant={review.flagged && !review.hidden ? "danger" : "outline"}
        size="xs"
        onClick={() => {
          dispatch(marketplaceActions.toggleReviewHidden(review.id));
          toast.success(review.hidden ? "Review is visible again." : "Review hidden from customers.");
        }}
      >
        {review.hidden ? <><Eye />Show</> : <><EyeOff />Hide</>}
      </Button>
    </li>
  );
}

export function ComplaintsScreen() {
  const complaints = useAppSelector((s) => s.support.complaints);
  const reviews = useAppSelector((s) => s.marketplace.reviews);
  const cancelled = useAllBookings().filter((b) => b.status === "cancelled");
  const customer = useCustomerLookup();
  const provider = useProviderLookup();
  const wide = useWide();
  const [tab, setTab] = useState<"complaints" | "cancellations">("complaints");
  const [selected, setSelected] = useState<string | null>(null);
  const current = complaints.find((c) => c.id === selected) ?? (wide ? complaints[0] : undefined);
  // Flagged reviews need attention first.
  const queue = [...reviews].sort((a, b) => Number(Boolean(b.flagged)) - Number(Boolean(a.flagged))).slice(0, 3);

  return (
    <AdminPage title="Complaints, refunds & reviews" subtitle="Track issues with notes and status, record refunds and moderate reviews.">
      <div className="flex gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <Card className="flex flex-col gap-3 p-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-[15px] font-bold">Complaints & cancellations</h2>
              <UnderlineTabs label="List" value={tab} onChange={setTab} className="border-0" options={[{ value: "complaints", label: `Complaints (${complaints.length})` }, { value: "cancellations", label: `Cancellations (${cancelled.length})` }]} />
            </div>
            {tab === "complaints" ? (
              <Table label="Complaints" headings={["Ticket", "Customer", "Provider", "Reason", "Status"]}>
                {complaints.map((c) => (
                  <tr key={c.id} {...rowButton(c.id === current?.id, () => setSelected(c.id))}>
                    <td className="whitespace-nowrap"><button type="button" onClick={() => setSelected(c.id)} className="block font-semibold hover:text-teal">{c.id}</button><span className="text-[12px] text-gray">{c.bookingId}</span></td>
                    <td><span className="flex items-center gap-2 font-semibold"><Avatar src={c.customerAvatar} alt="" size={28} />{c.customerName}</span></td>
                    <td>{c.providerName}</td>
                    <td>{c.reason}</td>
                    <td><StatusBadge tone={STATUS[c.status].tone}>{STATUS[c.status].label}</StatusBadge></td>
                  </tr>
                ))}
              </Table>
            ) : (
              <Table label="Cancellations" headings={["Booking", "Customer", "Provider", "Service", "Reason"]}>
                {cancelled.map((b) => (
                  <tr key={b.id}>
                    <td className="font-semibold whitespace-nowrap"><Link href={`/admin/bookings?id=${b.id}`} className="hover:text-teal">{b.id}</Link></td>
                    <td>{customer(b.customerId).name}</td>
                    <td>{provider(b.providerId)?.name}</td>
                    <td>{b.title}</td>
                    <td className="max-w-[220px] break-words">{b.cancelReason ?? "Not given"}</td>
                  </tr>
                ))}
                {!cancelled.length && <EmptyRow columns={5}>No cancellations.</EmptyRow>}
              </Table>
            )}
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold">Reviews moderation</h2>
              <Link href="/admin/reviews" className="text-[12px] font-semibold text-teal">All reviews</Link>
            </div>
            <ul className="divide-y divide-line">{queue.map((r) => <ReviewRow key={r.id} review={r} />)}</ul>
          </Card>
        </div>
        {current && tab === "complaints" && (
          <DetailPanel open={Boolean(selected)} onClose={() => setSelected(null)} label={`Details for ${current.id}`}>
            <Panel key={current.id} complaint={current} />
          </DetailPanel>
        )}
      </div>
    </AdminPage>
  );
}

export function AdminReviewsScreen() {
  const reviews = useAppSelector((s) => s.marketplace.reviews);
  const [filter, setFilter] = useState<"all" | "flagged" | "hidden">("all");
  const rows = reviews.filter((r) => filter === "all" || r[filter]);
  return (
    <AdminPage title="Reviews" subtitle="Hide reviews that break the rules. Hidden reviews don't show to customers.">
      <div className="flex gap-2">
        {(["all", "flagged", "hidden"] as const).map((v) => <Chip key={v} selected={filter === v} onClick={() => setFilter(v)} className="capitalize">{v}</Chip>)}
      </div>
      <Card className="max-w-[880px] px-5">
        <ul className="divide-y divide-line">{rows.map((r) => <ReviewRow key={r.id} review={r} />)}</ul>
        {!rows.length && <p className="py-8 text-center text-[13px] text-gray">No {filter} reviews.</p>}
      </Card>
    </AdminPage>
  );
}
