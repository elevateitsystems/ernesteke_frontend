import type { Tone } from "./ui";
import type { Booking, BookingStatus } from "@/lib/types";

const BASE: Record<BookingStatus, { label: string; tone: Tone }> = {
  requested: { label: "Quote pending", tone: "warning" },
  quoted: { label: "Quote pending", tone: "warning" },
  scheduled: { label: "Scheduled", tone: "info" },
  in_progress: { label: "In progress", tone: "success" },
  awaiting_payment: { label: "Awaiting payment", tone: "danger" },
  completed: { label: "Completed", tone: "navy" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  declined: { label: "Declined", tone: "neutral" },
};

export function statusMeta(status: BookingStatus, viewer: "customer" | "provider" | "admin" = "customer") {
  if (viewer === "provider") {
    if (status === "requested") return { label: "New", tone: "warning" as Tone };
    if (status === "quoted") return { label: "Quote sent", tone: "info" as Tone };
  }
  return BASE[status];
}

export const isActive = (b: Booking) => !["completed", "cancelled", "declined"].includes(b.status);

export const visibleTo = (side: "customer" | "provider" | "admin") => (b: Booking) =>
  side === "admin" || !b.audience || b.audience === side;

export const bookingNumber = (id: string) => `#${id.split("-").pop()}`;
