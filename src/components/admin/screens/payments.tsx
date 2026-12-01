"use client";

import { useState } from "react";
import { BadgeCheck, Clock, CreditCard, Download, ExternalLink, Info, TrendingUp, Wallet, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Chip, SearchField } from "@/components/shared/controls";
import { ConfirmDialog } from "@/components/shared/dialogs";
import { Avatar, Card, Note, StatusBadge, type Tone } from "@/components/shared/ui";
import { downloadCsv } from "@/lib/download";
import { commissionOf, naira, payoutOf } from "@/lib/format";
import type { Withdrawal } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { financeActions } from "@/store/slices/finance";
import { millions, useAdminStats, useProviderLookup } from "../data";
import { AdminPage, EmptyRow, StatCard, Table } from "../ui";

const STATUS: Record<Withdrawal["status"], { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "warning" },
  approved: { label: "Approved", tone: "info" },
  paid: { label: "Paid", tone: "neutral" },
  rejected: { label: "Rejected", tone: "danger" },
};

function WithdrawalActions({ withdrawal, name }: { withdrawal: Withdrawal; name: string }) {
  const dispatch = useAppDispatch();
  const decide = (status: "approved" | "paid" | "rejected") => {
    dispatch(financeActions.decideWithdrawal({ id: withdrawal.id, status }));
    toast.success(`Withdrawal for ${name} ${status === "paid" ? "marked as paid" : status}.`);
  };
  if (withdrawal.status === "pending") {
    return (
      <span className="flex items-center gap-2">
        <ConfirmDialog title="Reject this withdrawal?" description={`${naira(withdrawal.amount)} goes back to ${name}'s wallet.`} confirmLabel="Reject" destructive onConfirm={() => decide("rejected")}>
          <Button variant="outline" size="icon-sm" className="border-line" aria-label={`Reject withdrawal for ${name}`}><X /></Button>
        </ConfirmDialog>
        <Button variant="flat" size="xs" onClick={() => decide("approved")}>Approve</Button>
      </span>
    );
  }
  if (withdrawal.status === "approved") {
    return (
      <ConfirmDialog title="Mark as paid?" description={`Confirm that you've sent ${naira(withdrawal.amount)} to ${withdrawal.bank}.`} confirmLabel="Mark as paid" onConfirm={() => decide("paid")}>
        <Button variant="soft" size="xs">Mark as paid</Button>
      </ConfirmDialog>
    );
  }
  return <StatusBadge tone={STATUS[withdrawal.status].tone} dot={false}>{STATUS[withdrawal.status].label}</StatusBadge>;
}

function WithdrawalRow({ withdrawal }: { withdrawal: Withdrawal }) {
  const provider = useProviderLookup()(withdrawal.providerId);
  return (
    <li className="flex items-center gap-2.5 py-3">
      <Avatar src={provider?.avatar ?? "/images/av1.jpg"} alt="" size={34} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-semibold">{provider?.short}</p>
        <p className="truncate text-[11px] text-gray">{withdrawal.status === "paid" ? withdrawal.date : withdrawal.bank}</p>
      </div>
      <span className="text-[13px] font-bold">{naira(withdrawal.amount)}</span>
      <WithdrawalActions withdrawal={withdrawal} name={provider?.short ?? "provider"} />
    </li>
  );
}

function Stats() {
  const stats = useAdminStats();
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard label="Verified payments" value={millions(stats.gross)} highlight="+22%" detail="vs last month" icon={CreditCard} tone="info" />
      <StatCard label="Commission (10%)" value={millions(stats.commission)} highlight="+22%" detail="vs last month" icon={TrendingUp} tone="warning" />
      <StatCard label="Credited to providers (90%)" value={millions(stats.credited)} highlight="+22%" detail="vs last month" icon={Wallet} tone="success" />
      <StatCard label="Withdrawals pending" value={naira(stats.pendingWithdrawals.total)} highlight={`${stats.pendingWithdrawals.count} requests`} detail="to review" icon={Clock} tone="danger" />
    </div>
  );
}

export function PaymentsScreen() {
  const payments = useAppSelector((s) => s.finance.payments);
  const withdrawals = useAppSelector((s) => s.finance.withdrawals);
  const provider = useProviderLookup();
  const [query, setQuery] = useState("");
  const open = withdrawals.filter((w) => w.status === "pending" || w.status === "approved");
  const paid = withdrawals.filter((w) => w.status === "paid");
  const rows = payments.filter((p) => `${p.reference} ${p.bookingId} ${p.customerName}`.toLowerCase().includes(query.trim().toLowerCase()));

  const exportCsv = () => {
    downloadCsv("alihome-payments.csv", [
      ["Reference", "Booking", "Date", "Customer", "Provider", "Amount", "Commission", "Provider share"],
      ...rows.map((p) => [p.reference, p.bookingId, p.date, p.customerName, provider(p.providerId)?.name ?? "", p.amount, commissionOf(p.amount), payoutOf(p.amount)]),
    ]);
    toast.success("Payments downloaded.");
  };

  return (
    <AdminPage
      title="Payments & withdrawals"
      subtitle="Customer payments, 10% commission and provider payouts."
      actions={
        <>
          <Button variant="outline" size="lg" onClick={() => toast.info("There is no Paystack account connected in this demo.")}><ExternalLink />Paystack dashboard</Button>
          <Button variant="outline" size="lg" onClick={exportCsv}><Download />Export</Button>
        </>
      }
    >
      <Stats />
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_400px]">
        <Card className="flex min-w-0 flex-col gap-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[15px] font-bold">Payments (Paystack)</h2>
            <SearchField value={query} onChange={setQuery} placeholder="Search payments" className="h-9 w-full sm:w-56" />
          </div>
          <Table label="Payments" headings={["Reference", "Customer", "Amount", "Commission 10%", "Provider 90%"]} minWidth={620}>
            {rows.map((p) => (
              <tr key={p.reference}>
                <td>
                  <span className="flex items-center gap-1.5 font-semibold"><BadgeCheck className="size-4 shrink-0 fill-teal text-white" /><span className="max-w-[150px] truncate" title={p.reference}>{p.reference}</span></span>
                  <span className="block text-[12px] text-gray">{p.bookingId} · {p.date}</span>
                </td>
                <td>{p.customerName}</td>
                <td className="font-bold">{naira(p.amount)}</td>
                <td>{naira(commissionOf(p.amount))}</td>
                <td className="font-bold text-teal-700">{naira(payoutOf(p.amount))}</td>
              </tr>
            ))}
            {!rows.length && <EmptyRow columns={5}>No payments match.</EmptyRow>}
          </Table>
          <p className="text-[12px] text-gray">Sample records. Live payments would be verified server-side through Paystack.</p>
        </Card>
        <Card className="flex flex-col gap-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold">Withdrawal requests</h2>
            <StatusBadge tone="warning">{open.filter((w) => w.status === "pending").length} pending</StatusBadge>
          </div>
          <ul className="divide-y divide-line">{open.map((w) => <WithdrawalRow key={w.id} withdrawal={w} />)}</ul>
          {!open.length && <p className="text-[13px] text-gray">No requests are waiting.</p>}
          <Note icon={Info} tone="amber">Approving marks the request for payout. Send the transfer manually, then mark it as paid.</Note>
          <h3 className="pt-1 text-[13px] font-semibold">Recently paid</h3>
          <ul className="divide-y divide-line">{paid.slice(0, 3).map((w) => <WithdrawalRow key={w.id} withdrawal={w} />)}</ul>
        </Card>
      </div>
    </AdminPage>
  );
}

export function WithdrawalsScreen() {
  const withdrawals = useAppSelector((s) => s.finance.withdrawals);
  const provider = useProviderLookup();
  const [filter, setFilter] = useState<Withdrawal["status"] | "all">("all");
  const rows = withdrawals.filter((w) => filter === "all" || w.status === filter);
  return (
    <AdminPage title="Withdrawals" subtitle="Review provider payout requests, then mark them as paid once the transfer is sent.">
      <Stats />
      <div className="flex flex-wrap gap-2">
        {(["all", "pending", "approved", "paid", "rejected"] as const).map((v) => <Chip key={v} selected={filter === v} onClick={() => setFilter(v)}>{v === "all" ? "All" : STATUS[v].label}</Chip>)}
      </div>
      <Card className="p-5">
        <Table label="Withdrawals" headings={["Reference", "Provider", "Bank", "Requested", "Amount", "Status", "Action"]} minWidth={780}>
          {rows.map((w) => (
            <tr key={w.id}>
              <td className="font-semibold whitespace-nowrap">{w.id}</td>
              <td><span className="flex items-center gap-2 font-semibold"><Avatar src={provider(w.providerId)?.avatar ?? "/images/av1.jpg"} alt="" size={30} />{provider(w.providerId)?.name}</span></td>
              <td>{w.bank}</td>
              <td>{w.date}</td>
              <td className="font-bold">{naira(w.amount)}</td>
              <td><StatusBadge tone={STATUS[w.status].tone}>{STATUS[w.status].label}</StatusBadge></td>
              <td>{w.status === "pending" || w.status === "approved" ? <WithdrawalActions withdrawal={w} name={provider(w.providerId)?.short ?? "provider"} /> : <span className="text-gray">—</span>}</td>
            </tr>
          ))}
          {!rows.length && <EmptyRow columns={7}>No withdrawals with this status.</EmptyRow>}
        </Table>
      </Card>
    </AdminPage>
  );
}
