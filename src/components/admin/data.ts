import { ADMIN_BASE } from "@/data/admin";
import { customers, DEMO_CUSTOMER_ID, UNLISTED_PROVIDERS } from "@/data/seed";
import { commissionOf } from "@/lib/format";
import type { Booking, Provider } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";

export function useCustomerLookup() {
  const sessionName = useAppSelector((s) => s.session.name);
  return (id: string) => {
    const c = customers.find((x) => x.id === id) ?? { id, name: "Customer", avatar: "/images/av1.jpg" };
    return id === DEMO_CUSTOMER_ID ? { ...c, name: sessionName } : c;
  };
}

export function useProviderLookup() {
  const providers = useAppSelector((s) => s.marketplace.providers);
  return (id: string): Provider | undefined => providers.find((p) => p.id === id);
}

/** All bookings, newest first. Provider-only seed rows are left out so admin lists have no near-duplicates. */
export function useAllBookings(): Booking[] {
  const items = useAppSelector((s) => s.bookings.items);
  return items.filter((b) => b.audience !== "provider").sort((a, b) => b.id.localeCompare(a.id));
}

export function useAdminStats() {
  const items = useAppSelector((s) => s.bookings.items);
  const providers = useAppSelector((s) => s.marketplace.providers);
  const payments = useAppSelector((s) => s.finance.payments);
  const withdrawals = useAppSelector((s) => s.finance.withdrawals);
  const complaints = useAppSelector((s) => s.support.complaints);

  const listed = (status: Provider["status"]) => providers.filter((p) => p.status === status).length;
  const verified = UNLISTED_PROVIDERS.verified + listed("verified");
  const pending = UNLISTED_PROVIDERS.pending + listed("pending");
  const suspended = UNLISTED_PROVIDERS.suspended + listed("suspended");
  const newBookings = items.filter((b) => b.requestedAt.startsWith("Today")).length;
  const gross = ADMIN_BASE.grossPayments + payments.filter((p) => p.reference.startsWith("PSK_demo_")).reduce((sum, p) => sum + p.amount, 0);
  const waiting = withdrawals.filter((w) => w.status === "pending");

  return {
    totalBookings: ADMIN_BASE.totalBookings + newBookings,
    gross,
    commission: commissionOf(gross),
    credited: gross - commissionOf(gross),
    providers: { verified, pending, suspended, all: verified + pending + suspended },
    pendingWithdrawals: { count: waiting.length, total: waiting.reduce((sum, w) => sum + w.amount, 0) },
    openComplaints: complaints.filter((c) => c.status !== "resolved").length,
  };
}

export const millions = (value: number) => `₦${(value / 1_000_000).toFixed(value < 10_000_000 ? 2 : 1)}M`;
