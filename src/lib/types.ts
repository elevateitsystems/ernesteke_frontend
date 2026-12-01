export type Id = string;

export type BookingStatus =
  | "requested"
  | "quoted"
  | "scheduled"
  | "in_progress"
  | "awaiting_payment"
  | "completed"
  | "cancelled"
  | "declined";

export interface Booking {
  id: Id; // AH-BK-1042
  title: string;
  providerId: Id;
  customerId: Id;
  status: BookingStatus;
  area: string;
  address: string;
  image: string;
  date: string; // "Fri, 28 Nov"
  time: string; // "9:00 AM"
  description: string;
  photos: string[];
  amount?: number;
  quoteId?: Id;
  requestedAt: string;
  acceptedAt?: string;
  onTheWayAt?: string;
  startedAt?: string;
  completedAt?: string;
  paidAt?: string;
  cancelReason?: string;
  rated?: boolean;
  /** A request the provider has started discussing but not yet quoted. */
  chatting?: boolean;
  /** Seed rows that only exist to fill one side of the demo. Omitted means visible to everyone. */
  audience?: "customer" | "provider" | "admin";
}

export interface Quote {
  id: Id; // AH-QT-20481
  bookingId: Id;
  amount: number;
  date: string;
  time: string;
  summary: string;
  scope: string;
  supplies: string;
  note: string;
  validFor: string;
  status: "sent" | "accepted" | "declined";
}

export interface Customer {
  id: Id;
  name: string;
  avatar: string;
}

export type ProviderStatus = "verified" | "pending" | "suspended" | "rejected";

export interface ProviderDocument {
  name: string;
  file: string;
}

export interface Provider {
  id: Id;
  name: string;
  short: string;
  business: string;
  avatar: string;
  rating: number;
  reviewCount: number;
  jobsDone: number;
  areas: string[];
  phone: string;
  since: string;
  status: ProviderStatus;
  note: string; // "Verified 02 Mar"
  submittedAt: string;
  documents: ProviderDocument[];
  adminNote?: string;
}

export type ServiceKind = "home" | "deep" | "office" | "move";

export interface Service {
  id: Id;
  title: string;
  providerId: Id;
  kind: ServiceKind;
  category: string;
  image: string;
  rating: number;
  reviewCount: number;
  areas: string[];
  description: string;
  includes: string[];
  published: boolean;
}

export interface Review {
  id: Id;
  providerId: Id;
  author: string;
  authorAvatar: string;
  rating: number;
  text: string;
  when: string;
  flagged?: boolean;
  hidden?: boolean;
}

export interface Message {
  id: Id;
  from: "customer" | "provider";
  text?: string;
  image?: string;
  quoteId?: Id;
  time: string;
}

export interface Thread {
  id: Id; // `${providerId}__${customerId}`
  providerId: Id;
  customerId: Id;
  messages: Message[];
  unreadCustomer: number;
  unreadProvider: number;
}

export type NotificationKind = "quote" | "message" | "confirmed" | "payment" | "offer" | "rate";

export interface AppNotification {
  id: Id;
  kind: NotificationKind;
  title: string;
  body: string;
  time: string;
  day: "Today" | "Earlier";
  unread: boolean;
  href: string;
}

export interface Address {
  id: Id;
  label: string;
  line: string;
  area: string;
  isDefault: boolean;
}

export interface Transaction {
  id: Id;
  type: "earning" | "withdrawal";
  title: string;
  reference: string;
  date: string;
  jobAmount?: number;
  commission?: number;
  amount: number; // signed
  status: "credited" | "pending" | "approved" | "paid" | "rejected";
}

export interface Withdrawal {
  id: Id;
  providerId: Id;
  amount: number;
  bank: string;
  date: string;
  status: "pending" | "approved" | "paid" | "rejected";
}

export interface Payment {
  reference: string;
  bookingId: Id;
  customerName: string;
  providerId: Id;
  amount: number;
  date: string;
}

export type ComplaintStatus = "open" | "investigating" | "refund_recorded" | "resolved";

export interface Complaint {
  id: Id;
  bookingId: Id;
  customerName: string;
  customerAvatar: string;
  providerName: string;
  reason: string;
  details: string;
  photo?: string;
  amount: number;
  status: ComplaintStatus;
  notes: { id: Id; by: string; at: string; text: string }[];
}

export interface StateRegion {
  id: Id;
  name: string;
  detail: string;
  live: boolean;
}

export type CategoryIcon =
  | "sparkles"
  | "wrench"
  | "zap"
  | "snowflake"
  | "roller"
  | "bug"
  | "shirt"
  | "grid";

export interface Category {
  id: Id;
  name: string;
  icon: CategoryIcon;
  live: boolean;
  providers: number;
}

export interface Banner {
  id: Id;
  badge: string;
  title: string;
  subtitle: string;
  cta: string;
  href: string;
  image: string;
  status: "active" | "scheduled" | "hidden";
}
