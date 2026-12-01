"use client";

import Link from "next/link";
import { CalendarDays, CreditCard, Download, ShieldAlert, ShieldCheck, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { statusMeta } from "@/components/shared/booking-status";
import { Avatar, Card, StatusBadge } from "@/components/shared/ui";
import { ADMIN } from "@/data/seed";
import { downloadCsv } from "@/lib/download";
import { naira } from "@/lib/format";
import { useAppSelector } from "@/store/hooks";
import { BookingsChart } from "../bookings-chart";
import { millions, useAdminStats, useAllBookings, useCustomerLookup, useProviderLookup } from "../data";
import { AdminPage, EmptyRow, StatCard, Table } from "../ui";

export function AdminDashboard() {
  const stats = useAdminStats();
  const bookings = useAllBookings();
  const customer = useCustomerLookup();
  const provider = useProviderLookup();
  const pending = useAppSelector((s) => s.marketplace.providers).filter((p) => p.status === "pending");

  const exportReport = () => {
    downloadCsv("alihome-report.csv", [
      ["Metric", "Value"],
      ["Total bookings", stats.totalBookings],
      ["Payments (GMV, NGN)", stats.gross],
      ["Commission 10% (NGN)", stats.commission],
      ["Verified providers", stats.providers.verified],
      ["Pending verifications", stats.providers.pending],
      ["Open complaints", stats.openComplaints],
      ["Withdrawals to approve", stats.pendingWithdrawals.count],
    ]);
    toast.success("Report downloaded.");
  };

  return (
    <AdminPage title={`Good morning, ${ADMIN.name}`} subtitle="Here is what is happening on Alihome in Lagos today." actions={<Button variant="outline" size="lg" onClick={exportReport}><Download />Export report</Button>}>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Total bookings" value={stats.totalBookings.toLocaleString("en-NG")} highlight="+18%" detail="vs last month" icon={CalendarDays} tone="success" />
        <StatCard label="Payments (GMV)" value={millions(stats.gross)} highlight="+22%" detail="vs last month" icon={CreditCard} tone="info" />
        <StatCard label="Commission (10%)" value={millions(stats.commission)} highlight="+22%" detail="vs last month" icon={TrendingUp} tone="warning" />
        <StatCard label="Active providers" value={stats.providers.verified} highlight="+12" detail="vs last month" icon={ShieldCheck} tone="success" />
        <StatCard label="Pending verifications" value={stats.providers.pending} highlight="3 new" detail="vs last month" icon={ShieldAlert} tone="danger" />
      </div>
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <BookingsChart />
        <Card className="flex flex-col gap-2 p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold">Pending verifications</h2>
            <Link href="/admin/providers?status=pending" className="text-[12px] font-semibold text-teal">View all</Link>
          </div>
          <ul className="divide-y divide-line">
            {pending.slice(0, 3).map((p) => (
              <li key={p.id} className="flex items-center gap-2.5 py-2.5">
                <Avatar src={p.avatar} alt="" size={34} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold">{p.name}</p>
                  <p className="text-[11px] text-gray">{p.areas[0]} · {p.documents.length} {p.documents.length === 1 ? "doc" : "docs"}</p>
                </div>
                <Button asChild variant="soft" size="xs"><Link href={`/admin/providers?id=${p.id}`}>Review</Link></Button>
              </li>
            ))}
            {!pending.length && <li className="py-3 text-[13px] text-gray">No listed providers are waiting.</li>}
          </ul>
          <div className="mt-auto grid grid-cols-2 gap-3 pt-2">
            <Link href="/admin/complaints" className="rounded-[14px] bg-danger-50 p-3">
              <span className="block text-[20px] leading-6 font-extrabold text-danger">{stats.openComplaints}</span>
              <span className="text-[11px] text-gray">Open complaints</span>
            </Link>
            <Link href="/admin/withdrawals" className="rounded-[14px] bg-amber-50 p-3">
              <span className="block text-[20px] leading-6 font-extrabold text-amber-700">{stats.pendingWithdrawals.count}</span>
              <span className="text-[11px] text-gray">Withdrawals to approve</span>
            </Link>
          </div>
        </Card>
      </div>
      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-[15px] font-bold">Recent bookings</h2>
          <Link href="/admin/bookings" className="text-[12px] font-semibold text-teal">View all bookings</Link>
        </div>
        <Table label="Recent bookings" headings={["Booking", "Customer", "Provider", "Service", "Area", "Quote", "Status"]} minWidth={820}>
          {bookings.slice(0, 5).map((b) => {
            const status = statusMeta(b.status, "admin");
            return (
              <tr key={b.id}>
                <td className="font-semibold whitespace-nowrap"><Link href={`/admin/bookings?id=${b.id}`} className="hover:text-teal">{b.id}</Link></td>
                <td><span className="flex items-center gap-2.5 font-semibold"><Avatar src={customer(b.customerId).avatar} alt="" size={30} />{customer(b.customerId).name}</span></td>
                <td>{provider(b.providerId)?.name}</td>
                <td>{b.title}</td>
                <td>{b.area}</td>
                <td className="font-semibold">{b.amount ? naira(b.amount) : "—"}</td>
                <td><StatusBadge tone={status.tone}>{status.label}</StatusBadge></td>
              </tr>
            );
          })}
          {!bookings.length && <EmptyRow columns={7}>No bookings yet.</EmptyRow>}
        </Table>
      </Card>
    </AdminPage>
  );
}
