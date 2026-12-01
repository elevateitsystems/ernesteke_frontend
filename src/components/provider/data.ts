import { visibleTo, statusMeta } from "@/components/shared/booking-status";
import { customers, DEMO_CUSTOMER_ID, DEMO_PROVIDER_ID } from "@/data/seed";
import type { Booking } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";

/** Everything the signed-in demo provider needs to see about their work. */
export function useProviderData() {
  const me = useAppSelector((s) => s.marketplace.providers.find((p) => p.id === DEMO_PROVIDER_ID))!;
  const all = useAppSelector((s) => s.bookings.items);
  const mine = all.filter((b) => b.providerId === DEMO_PROVIDER_ID).filter(visibleTo("provider"));
  return {
    me,
    bookings: mine,
    requests: mine.filter((b) => b.status === "requested"),
    upcoming: mine.filter((b) => b.status === "in_progress" || b.status === "scheduled").sort((a, b) => Number(b.status === "in_progress") - Number(a.status === "in_progress")),
  };
}

export function useCustomer(id: string) {
  const sessionName = useAppSelector((s) => s.session.name);
  const found = customers.find((c) => c.id === id) ?? { id, name: "Customer", avatar: "/images/av1.jpg" };
  return id === DEMO_CUSTOMER_ID ? { ...found, name: sessionName } : found;
}

export const providerStatus = (b: Booking) =>
  b.status === "requested" && b.chatting ? { label: "Chatting", tone: "info" as const } : statusMeta(b.status, "provider");
