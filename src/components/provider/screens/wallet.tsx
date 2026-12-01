"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ArrowDownToLine, Building2, Clock, Download, ReceiptText, Upload } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Chip } from "@/components/shared/controls";
import { FormField } from "@/components/shared/form";
import { PageHeader } from "@/components/shared/mobile";
import { Card, Detail, IconTile, Note, StatusBadge, type Tone } from "@/components/shared/ui";
import { DEMO_PROVIDER_ID } from "@/data/seed";
import { downloadCsv } from "@/lib/download";
import { naira, signedNaira, uid } from "@/lib/format";
import { toAmount, withdrawalSchema } from "@/lib/schemas";
import type { Transaction } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { financeActions } from "@/store/slices/finance";
import { ProviderPage } from "../shell";

const STATUS: Record<Transaction["status"], { label: string; tone: Tone }> = {
  credited: { label: "Credited", tone: "success" },
  pending: { label: "Pending approval", tone: "warning" },
  approved: { label: "Approved", tone: "info" },
  paid: { label: "Paid", tone: "neutral" },
  rejected: { label: "Rejected", tone: "danger" },
};

function WithdrawForm({ onDone }: { onDone?: () => void }) {
  const dispatch = useAppDispatch();
  const wallet = useAppSelector((s) => s.finance.wallet);
  const { control, handleSubmit, reset } = useForm<z.infer<ReturnType<typeof withdrawalSchema>>>({
    resolver: zodResolver(withdrawalSchema(wallet.balance)),
    defaultValues: { amount: "", bank: wallet.bank },
  });
  const submit = handleSubmit((v) => {
    const amount = toAmount(v.amount);
    // Short sequential-looking reference, like the ones in the design.
    const id = `WD-${uid("w").slice(-6).toUpperCase()}`;
    dispatch(financeActions.requestWithdrawal({ id, amount, bank: v.bank }));
    toast.success(`Withdrawal of ${naira(amount)} sent for approval.`);
    reset({ amount: "", bank: v.bank });
    onDone?.();
  });
  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-4">
      <FormField control={control} name="amount" label="Amount" hint={`Available: ${naira(wallet.balance)}`}>
        {(f) => (
          <div className="flex h-14 items-center gap-2 rounded-[14px] border border-line bg-white px-4 focus-within:border-teal focus-within:shadow-focus has-aria-invalid:border-danger">
            <span className="text-[18px] font-bold text-gray">₦</span>
            <input
              {...f}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "").slice(0, 9);
                f.onChange(digits ? Number(digits).toLocaleString("en-NG") : "");
              }}
              inputMode="numeric"
              placeholder="100,000"
              className="h-full min-w-0 flex-1 bg-transparent text-[20px] font-bold outline-none placeholder:text-dot"
            />
          </div>
        )}
      </FormField>
      <FormField control={control} name="bank" label="To bank account">
        {(f) => (
          <Select value={f.value as string} onValueChange={f.onChange}>
            <SelectTrigger id={f.id}><span className="flex items-center gap-2.5"><Building2 className="size-4 text-teal" /><SelectValue /></span></SelectTrigger>
            <SelectContent position="popper"><SelectItem value={wallet.bank}>{wallet.bank}</SelectItem></SelectContent>
          </Select>
        )}
      </FormField>
      <Note icon={Clock} tone="amber">Requests are reviewed by the admin before payout. You&apos;ll be notified in-app and by email.</Note>
      <Button type="submit" size="xl" disabled={wallet.balance < 1000}><Upload />Request withdrawal</Button>
    </form>
  );
}

export function WalletScreen() {
  const wallet = useAppSelector((s) => s.finance.wallet);
  const transactions = useAppSelector((s) => s.finance.transactions);
  const pending = useAppSelector((s) => s.finance.withdrawals.filter((w) => w.providerId === DEMO_PROVIDER_ID && (w.status === "pending" || w.status === "approved")).reduce((sum, w) => sum + w.amount, 0));
  const [dialog, setDialog] = useState(false);
  const [filter, setFilter] = useState<"all" | "earning" | "withdrawal">("all");
  const [expanded, setExpanded] = useState(false);
  const latest = transactions.find((t) => t.type === "earning");
  const filtered = transactions.filter((t) => filter === "all" || t.type === filter);

  const statement = () => {
    downloadCsv("alihome-statement.csv", [
      ["Date", "Description", "Reference", "Job amount", "Commission", "Wallet change", "Status"],
      ...transactions.map((t) => [t.date, t.title, t.reference, t.jobAmount ?? "", t.commission ?? "", t.amount, STATUS[t.status].label]),
    ]);
    toast.success("Statement downloaded.");
  };

  const balance = (
    <section className="relative overflow-hidden rounded-[24px] bg-wallet-gradient p-5 text-white lg:p-6" aria-label="Wallet balance">
      <div aria-hidden className="absolute -top-16 -right-10 size-52 rounded-full bg-white/[0.07]" />
      <p className="relative text-[12px] text-white/70">Available balance</p>
      <p className="relative text-[34px] leading-[42px] font-extrabold tracking-[-0.7px]">{naira(wallet.balance)}</p>
      <dl className="relative mt-3 flex flex-wrap gap-x-8 gap-y-2">
        {[
          ["Pending withdrawal", pending],
          ["Earned this month", wallet.earnedThisMonth],
          ["Commission paid", wallet.commissionPaid],
        ].map(([label, value], i) => (
          <div key={label} className={i === 2 ? "hidden lg:block" : undefined}>
            <dt className="text-[11px] text-white/65">{label}</dt>
            <dd className="text-[14px] font-bold">{naira(value as number)}</dd>
          </div>
        ))}
      </dl>
      <Button variant="outline" size="lg" className="relative mt-4 w-full border-0 lg:hidden" onClick={() => setDialog(true)}><Upload />Request withdrawal</Button>
    </section>
  );

  return (
    <>
      <PageHeader title="Wallet" back={false} className="lg:hidden" right={<Button variant="outline" size="icon" className="border-line" aria-label="Download statement" onClick={statement}><ReceiptText /></Button>} />
      <ProviderPage title="Earnings & wallet" subtitle="Your 90% share is credited after each paid job." actions={<Button variant="outline" size="lg" onClick={statement}><Download />Statement</Button>}>
        {/* Phones and tablets */}
        <div className="flex flex-col gap-4 pt-1 lg:hidden">
          {balance}
          {latest && (
            <Card className="p-4">
              <h2 className="mb-2.5 text-[13px] font-bold">Latest job · How your payout works</h2>
              <dl className="flex flex-col gap-1.5">
                <Detail label="Customer paid (via Paystack)">{naira(latest.jobAmount ?? 0)}</Detail>
                <Detail label="Alihome commission 10%"><span className="text-danger">−{naira(latest.commission ?? 0)}</span></Detail>
                <Detail label="Credited to wallet 90%" className="mt-1 border-t border-line pt-2.5"><span className="text-teal-700">{naira(latest.amount)}</span></Detail>
              </dl>
            </Card>
          )}
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-semibold">Activity</h2>
            {transactions.length > 4 && <Button variant="link" size="inline" onClick={() => setExpanded(!expanded)}>{expanded ? "Show less" : "See all"}</Button>}
          </div>
          <Card className="px-3.5">
            <ul className="divide-y divide-line">
              {transactions.slice(0, expanded ? undefined : 4).map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-3">
                  <IconTile icon={t.type === "earning" ? ArrowDownToLine : Upload} tone={t.type === "earning" ? "success" : "warning"} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{t.title.replace("Withdrawal · ", "To ")}</span>
                    <span className="block text-[11px] text-gray">{t.date}</span>
                  </span>
                  <span className="flex flex-col items-end gap-1">
                    <span className={t.amount > 0 ? "text-[13px] font-bold text-teal-700" : "text-[13px] font-bold"}>{signedNaira(t.amount)}</span>
                    <StatusBadge tone={STATUS[t.status].tone} dot={false} className="h-5">{STATUS[t.status].label}</StatusBadge>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Desktop */}
        <div className="hidden flex-col gap-4 lg:flex">
          <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
            {balance}
            <Card className="flex flex-col gap-3 p-5">
              <h2 className="text-[14px] font-bold">How your payout works</h2>
              <dl className="flex flex-col gap-2">
                <Detail label="Customer pays after the job (Paystack)">100%</Detail>
                <Detail label="Alihome commission"><span className="text-danger">10%</span></Detail>
                <Detail label="Credited to your wallet"><span className="text-teal-700">90%</span></Detail>
              </dl>
              <div className="flex h-2 overflow-hidden rounded-full" aria-hidden><span className="w-[90%] bg-teal" /><span className="w-[10%] bg-amber" /></div>
              <p className="text-[11px] text-gray">Withdrawals are approved by the Alihome admin, then sent to your bank.</p>
            </Card>
          </div>
          <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]">
            <Card className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[16px] font-bold">Transactions</h2>
                <div className="flex gap-2">
                  {([["all", "All"], ["earning", "Earnings"], ["withdrawal", "Withdrawals"]] as const).map(([value, label]) => (
                    <Chip key={value} selected={filter === value} onClick={() => setFilter(value)} className="h-8 text-[12px]">{label}</Chip>
                  ))}
                </div>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full min-w-[560px] text-left text-[13px]">
                  <thead>
                    <tr className="bg-offwhite text-[11px] tracking-[0.66px] text-gray uppercase">
                      {["Transaction", "Job amount", "Commission", "Wallet", "Status"].map((h) => <th key={h} scope="col" className="px-2.5 py-2.5 font-semibold first:rounded-l-[10px] last:rounded-r-[10px]">{h}</th>)}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface">
                    {filtered.map((t) => (
                      <tr key={t.id}>
                        <td className="px-2.5 py-3"><span className="block font-semibold">{t.title}</span><span className="text-[11px] text-gray">{t.date} · {t.reference}</span></td>
                        <td className="px-2.5">{t.jobAmount ? naira(t.jobAmount) : "—"}</td>
                        <td className="px-2.5 text-danger">{t.commission ? `−${naira(t.commission)}` : "—"}</td>
                        <td className={t.amount > 0 ? "px-2.5 font-bold text-teal-700" : "px-2.5 font-bold"}>{signedNaira(t.amount)}</td>
                        <td className="px-2.5"><StatusBadge tone={STATUS[t.status].tone}>{STATUS[t.status].label}</StatusBadge></td>
                      </tr>
                    ))}
                    {!filtered.length && <tr><td colSpan={5} className="py-6 text-center text-gray">No transactions.</td></tr>}
                  </tbody>
                </table>
              </div>
            </Card>
            <Card className="p-5">
              <h2 className="mb-4 text-[16px] font-bold">Request withdrawal</h2>
              <WithdrawForm />
            </Card>
          </div>
        </div>
      </ProviderPage>
      <Dialog open={dialog} onOpenChange={setDialog}>
        <DialogContent>
          <DialogTitle>Request withdrawal</DialogTitle>
          <DialogDescription className="sr-only">Send money from your wallet to your bank</DialogDescription>
          <WithdrawForm onDone={() => setDialog(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}
