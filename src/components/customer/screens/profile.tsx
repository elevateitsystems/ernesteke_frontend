"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { cn } from "cn";
import {
  Bell, Building2, ChevronRight, CreditCard, Download, EllipsisVertical, Flag, Heart, House,
  Lock, LogOut, Map, Pencil, RefreshCw, User, type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { EXPERIENCES, useResetDemo } from "@/components/shared/demo-menu";
import { ConfirmDialog } from "@/components/shared/dialogs";
import { FormField } from "@/components/shared/form";
import { PageHeader } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { Avatar, Card, EmptyState, IconTile, StatusBadge } from "@/components/shared/ui";
import { DEMO_CUSTOMER_ID, img } from "@/data/seed";
import { downloadText } from "@/lib/download";
import { naira, uid } from "@/lib/format";
import { addressSchema, profileSchema } from "@/lib/schemas";
import type { Address } from "@/lib/types";
import { visibleTo } from "@/components/shared/booking-status";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sessionActions } from "@/store/slices/session";
import { LocationDialog } from "../location-picker";
import { useStateName } from "../nav";

export const SECTIONS = ["info", "addresses", "payments", "notifications", "security"] as const;
export type Section = (typeof SECTIONS)[number];

const MENU: { section: Section | "help"; href: string; label: string; icon: LucideIcon }[] = [
  { section: "info", href: "/profile/info", label: "Personal info", icon: User },
  { section: "addresses", href: "/profile/addresses", label: "Saved addresses", icon: House },
  { section: "payments", href: "/profile/payments", label: "Payment history", icon: CreditCard },
  { section: "notifications", href: "/profile/notifications", label: "Notifications", icon: Bell },
  { section: "help", href: "/info/help", label: "Help & complaints", icon: Flag },
  { section: "security", href: "/profile/security", label: "Privacy & security", icon: Lock },
];

/** Seeded history that predates the bookings listed in the demo. */
const EARLIER_BOOKINGS = 5;

function useBookingCount() {
  const mine = useAppSelector((s) => s.bookings.items).filter(visibleTo("customer")).filter((b) => b.customerId === DEMO_CUSTOMER_ID);
  return mine.length + EARLIER_BOOKINGS;
}

const addressIcon = (a: Address) => (a.id === "home" ? House : a.id === "office" ? Building2 : Heart);

function AddressForm({ address, onDone }: { address: Address | null; onDone: () => void }) {
  const dispatch = useAppDispatch();
  const areas = useAppSelector((s) => s.marketplace.areas);
  const { control, handleSubmit } = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
    defaultValues: address ?? { label: "", line: "", area: "", isDefault: false },
  });
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit((v) => {
        dispatch(sessionActions.saveAddress({ ...v, id: address?.id ?? uid("addr") }));
        toast.success(address ? "Address updated." : "Address added.");
        onDone();
      })}
    >
      <FormField control={control} name="label" label="Name">{(f) => <Input {...f} placeholder="e.g. Home" />}</FormField>
      <FormField control={control} name="line" label="Street address">{(f) => <Input {...f} autoComplete="street-address" placeholder="House number, street, area" />}</FormField>
      <FormField control={control} name="area" label="Area">
        {(f) => (
          <Select value={f.value as string} onValueChange={f.onChange}>
            <SelectTrigger id={f.id} aria-invalid={f["aria-invalid"]}><SelectValue placeholder="Choose an area" /></SelectTrigger>
            <SelectContent position="popper">{areas.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
          </Select>
        )}
      </FormField>
      <FormField control={control} name="isDefault">
        {(f) => (
          <label className="flex cursor-pointer items-center gap-2.5 text-[13px]">
            <Checkbox id={f.id} checked={f.value as boolean} onCheckedChange={(v) => f.onChange(v === true)} />
            Use as my default address
          </label>
        )}
      </FormField>
      <Button type="submit" size="xl">Save address</Button>
    </form>
  );
}

function Addresses({ layout }: { layout: "rail" | "grid" | "list" }) {
  const dispatch = useAppDispatch();
  const addresses = useAppSelector((s) => s.session.addresses);
  const [editing, setEditing] = useState<Address | "new" | null>(null);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold">Saved addresses</h2>
        <Button variant="link" size="inline" className="text-[12px]" onClick={() => setEditing("new")}>+ Add new</Button>
      </div>
      {!addresses.length && <p className="text-[13px] text-gray">No addresses saved yet.</p>}
      <ul className={cn(layout === "rail" && "no-scrollbar -mx-6 flex gap-3 overflow-x-auto px-6 pb-2", layout === "grid" && "grid grid-cols-2 gap-4 xl:grid-cols-3", layout === "list" && "flex flex-col gap-3")}>
        {addresses.map((a) => {
          const Icon = addressIcon(a);
          return (
            <li key={a.id} className={cn(layout === "rail" && "w-[220px] shrink-0")}>
              <Card className="flex h-full flex-col gap-2 p-4">
                <div className="flex items-center gap-2.5">
                  <IconTile icon={Icon} className="size-8 rounded-[10px]" />
                  <span className="flex-1 truncate text-[13px] font-semibold">{a.label}</span>
                  {a.isDefault && <StatusBadge tone="success" dot={false}>Default</StatusBadge>}
                  {layout !== "rail" && <DropdownMenu>
                    <DropdownMenuTrigger asChild><Button variant="ghost" size="icon-sm" className="text-gray" aria-label={`Options for ${a.label}`}><EllipsisVertical /></Button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-44">
                      <DropdownMenuItem onSelect={() => setEditing(a)}>Edit</DropdownMenuItem>
                      {!a.isDefault && <DropdownMenuItem onSelect={() => dispatch(sessionActions.setDefaultAddress(a.id))}>Set as default</DropdownMenuItem>}
                      <DropdownMenuItem variant="destructive" disabled={addresses.length === 1} onSelect={() => { dispatch(sessionActions.removeAddress(a.id)); toast(`${a.label} removed.`); }}>Remove</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>}
                </div>
                <p className="text-[12px] leading-[17px] text-gray">{a.line}</p>
                <div className="mt-auto flex gap-4 pt-1">
                  <Button variant="link" size="inline" className="text-[12px]" onClick={() => setEditing(a)}>Edit</Button>
                  {!a.isDefault && layout !== "rail" && <Button variant="link" size="inline" className="text-[12px] text-gray" onClick={() => dispatch(sessionActions.setDefaultAddress(a.id))}>Set as default</Button>}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogTitle>{editing === "new" ? "Add an address" : "Edit address"}</DialogTitle>
          <DialogDescription className="sr-only">Address details</DialogDescription>
          {editing !== null && <AddressForm key={editing === "new" ? "new" : editing.id} address={editing === "new" ? null : editing} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function PersonalInfo({ onDone }: { onDone?: () => void }) {
  const dispatch = useAppDispatch();
  const { name, phone, email, stateId } = useAppSelector((s) => s.session);
  const states = useAppSelector((s) => s.marketplace.states);
  const { control, handleSubmit, reset, formState } = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name, phone, email, stateId },
  });
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit((v) => {
        dispatch(sessionActions.updateProfile(v));
        reset(v);
        toast.success("Profile saved.");
        onDone?.();
      })}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField control={control} name="name" label="Full name">{(f) => <Input {...f} autoComplete="name" />}</FormField>
        <FormField control={control} name="phone" label="Phone">{(f) => <Input {...f} type="tel" autoComplete="tel" />}</FormField>
        <FormField control={control} name="email" label="Email">{(f) => <Input {...f} type="email" autoComplete="email" />}</FormField>
        <FormField control={control} name="stateId" label="State">
          {(f) => (
            <Select value={f.value as string} onValueChange={f.onChange}>
              <SelectTrigger id={f.id}><SelectValue /></SelectTrigger>
              <SelectContent position="popper">{states.map((s) => <SelectItem key={s.id} value={s.id} disabled={!s.live}>{s.name}{!s.live && " (coming soon)"}</SelectItem>)}</SelectContent>
            </Select>
          )}
        </FormField>
      </div>
      <Button type="submit" size="lg" className="self-start" disabled={!formState.isDirty}>Save changes</Button>
    </form>
  );
}

function Preferences() {
  const dispatch = useAppDispatch();
  const prefs = useAppSelector((s) => s.session.prefs);
  const rows = [
    ["inApp", "Quotations and booking updates (in-app)"],
    ["email", "Quotations and booking updates (email)"],
    ["offers", "Offers and promotions"],
  ] as const;
  return (
    <ul className="divide-y divide-line">
      {rows.map(([key, label]) => (
        <li key={key}>
          <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5 text-[13px]">
            {label}
            <Switch checked={prefs[key]} onCheckedChange={(value) => { dispatch(sessionActions.setPref({ key, value })); toast.success("Preference saved."); }} />
          </label>
        </li>
      ))}
    </ul>
  );
}

function PaymentHistory() {
  const payments = useAppSelector((s) => s.finance.payments);
  const providers = useAppSelector((s) => s.marketplace.providers);
  const name = useAppSelector((s) => s.session.name);
  const mine = payments.filter((p) => p.customerName === name || p.customerName === "Ada Okafor");
  if (!mine.length) return <EmptyState icon={CreditCard} title="No payments yet" />;
  return (
    <ul className="divide-y divide-line">
      {mine.map((p) => {
        const provider = providers.find((x) => x.id === p.providerId);
        return (
          <li key={p.reference} className="flex items-center gap-3 py-3.5">
            <IconTile icon={CreditCard} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-semibold">{provider?.name}</span>
              <span className="block truncate text-[12px] text-gray">{p.bookingId} · {p.date}</span>
            </span>
            <span className="text-[14px] font-bold">{naira(p.amount)}</span>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={`Download receipt for ${p.bookingId}`}
              onClick={() => downloadText(`${p.reference}.txt`, `Alihome receipt (demo)\nReference: ${p.reference}\nBooking: ${p.bookingId}\nPaid to: ${provider?.name}\nAmount: ${naira(p.amount)}\nDate: ${p.date}`)}
            >
              <Download />
            </Button>
          </li>
        );
      })}
    </ul>
  );
}

function Security() {
  const reset = useResetDemo();
  return (
    <div className="flex flex-col gap-3 text-[13px] leading-5 text-gray">
      <p>This is a demonstration. There is no real account, password or server: everything you enter stays in this browser.</p>
      <p>Resetting removes your changes and restores the original sample data.</p>
      <ConfirmDialog title="Reset demo data?" description="All bookings, messages and edits you made will be removed from this browser." confirmLabel="Reset" destructive onConfirm={reset}>
        <Button variant="danger" size="lg" className="self-start"><RefreshCw />Reset demo data</Button>
      </ConfirmDialog>
    </div>
  );
}

const TITLES: Record<Section, string> = {
  info: "Personal info",
  addresses: "Saved addresses",
  payments: "Payment history",
  notifications: "Notifications",
  security: "Privacy & security",
};

export function ProfileScreen({ section }: { section?: string }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const reset = useResetDemo();
  const session = useAppSelector((s) => s.session);
  const stateName = useStateName();
  const bookingCount = useBookingCount();
  const [location, setLocation] = useState(false);

  if (section && !SECTIONS.includes(section as Section)) return <Missing what="Page" href="/profile" action="Back to account" />;
  const current = section as Section | undefined;

  function logOut() {
    dispatch(sessionActions.signOut());
    toast("You've been logged out.");
    router.push("/login");
  }

  if (!session.isAuthenticated) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <EmptyState icon={User} title="You're logged out" body="Log in to see your account, bookings and addresses.">
          <Button asChild variant="flat"><Link href="/login">Log in</Link></Button>
        </EmptyState>
      </div>
    );
  }

  const mobileMenu: [LucideIcon, string, string, string | (() => void)][] = [
    [House, "Saved addresses", `${session.addresses.length} addresses`, "/profile/addresses"],
    [CreditCard, "Payment history", "Paystack receipts", "/profile/payments"],
    [Bell, "Notifications", "In-app and email", "/profile/notifications"],
    [Map, "My state", stateName, () => setLocation(true)],
    [Flag, "Help & complaints", "Support and booking issues", "/info/help"],
    [Lock, "Privacy & security", "Demo data", "/profile/security"],
  ];

  return (
    <>
      {/* Phones and tablets */}
      <div className="flex flex-col pb-6 lg:hidden">
        {current ? (
          <>
            <PageHeader title={TITLES[current]} back="/profile" />
            <div className="px-6 pt-2">
              {current === "info" && <PersonalInfo onDone={() => router.push("/profile")} />}
              {current === "addresses" && <Addresses layout="list" />}
              {current === "payments" && <Card className="px-4"><PaymentHistory /></Card>}
              {current === "notifications" && <Card className="px-4"><Preferences /></Card>}
              {current === "security" && <Security />}
            </div>
          </>
        ) : (
          <>
            <PageHeader title="Profile" back={false} right={<Button asChild variant="outline" size="icon" className="border-line"><Link href="/profile/info" aria-label="Edit profile"><Pencil /></Link></Button>} />
            <div className="flex flex-col gap-4 px-6 pt-2">
              <div className="flex items-center gap-3.5">
                <Avatar src={img.ada} alt="" size={64} />
                <div className="min-w-0">
                  <p className="text-[18px] leading-6 font-bold">{session.name}</p>
                  <p className="text-[12px] text-gray">+234 {session.phone.replace(/^(\+234|0)\s*/, "")}</p>
                  <p className="truncate text-[12px] text-gray">{session.email}</p>
                </div>
              </div>
              <dl className="grid grid-cols-3 gap-2.5">
                {[["Bookings", bookingCount], ["Reviews", session.reviewCount], ["State", stateName]].map(([label, value]) => (
                  <Card key={label} className="flex flex-col-reverse items-center py-3">
                    <dt className="text-[11px] text-gray">{label}</dt>
                    <dd className="text-[17px] font-bold">{value}</dd>
                  </Card>
                ))}
              </dl>
              <Addresses layout="rail" />
              <Card className="px-4">
                <ul className="divide-y divide-line">
                  {mobileMenu.map(([icon, label, detail, target]) => {
                    const body = (
                      <>
                        <IconTile icon={icon} />
                        <span className="min-w-0 flex-1 text-left">
                          <span className="block text-[13px] font-semibold">{label}</span>
                          <span className="block text-[12px] text-gray">{detail}</span>
                        </span>
                        <ChevronRight className="size-4 text-subtle" />
                      </>
                    );
                    return (
                      <li key={label}>
                        {typeof target === "string" ? (
                          <Link href={target} className="flex items-center gap-3 py-3">{body}</Link>
                        ) : (
                          <button type="button" onClick={target} className="flex w-full items-center gap-3 py-3">{body}</button>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </Card>
              <h2 className="pt-2 text-[11px] font-semibold tracking-[0.88px] text-gray uppercase">Demo</h2>
              <Card className="px-4">
                <ul className="divide-y divide-line">
                  {EXPERIENCES.filter((e) => e.id !== "customer").map((e) => (
                    <li key={e.id}>
                      <Link href={e.href} className="flex items-center gap-3 py-3">
                        <IconTile icon={e.icon} tone="info" />
                        <span className="flex-1"><span className="block text-[13px] font-semibold">{e.label}</span><span className="block text-[12px] text-gray">{e.detail}</span></span>
                        <ChevronRight className="size-4 text-subtle" />
                      </Link>
                    </li>
                  ))}
                  <li>
                    <button type="button" onClick={reset} className="flex w-full items-center gap-3 py-3 text-left">
                      <IconTile icon={RefreshCw} tone="neutral" />
                      <span className="flex-1 text-[13px] font-semibold">Reset demo data</span>
                    </button>
                  </li>
                </ul>
              </Card>
              <Button variant="danger" size="xl" onClick={logOut}><LogOut />Log out</Button>
            </div>
          </>
        )}
      </div>

      {/* Desktop */}
      <div className="mx-auto hidden w-full max-w-[1248px] px-6 pt-8 pb-16 lg:block">
        <h1 className="text-[32px] leading-10 font-extrabold tracking-[-0.64px]">Account</h1>
        <div className="mt-6 grid grid-cols-[280px_minmax(0,1fr)] items-start gap-7">
          <Card className="p-3">
            <nav aria-label="Account">
              <ul className="flex flex-col gap-1">
                {MENU.map((m) => {
                  const on = m.section === (current ?? "info");
                  return (
                    <li key={m.label}>
                      <Link href={m.section === "info" ? "/profile" : m.href} aria-current={on ? "page" : undefined} className={cn("flex h-11 items-center gap-3 rounded-[12px] px-3 text-[13px] font-semibold", on ? "bg-teal-50 text-teal-700" : "text-ink hover:bg-canvas")}>
                        <m.icon className="size-[18px]" />{m.label}
                      </Link>
                    </li>
                  );
                })}
                <li>
                  <button type="button" onClick={logOut} className="flex h-11 w-full items-center gap-3 rounded-[12px] px-3 text-[13px] font-semibold text-ink hover:bg-canvas">
                    <LogOut className="size-[18px]" />Log out
                  </button>
                </li>
              </ul>
            </nav>
          </Card>
          <div className="flex min-w-0 flex-col gap-5">
            {!current || current === "info" ? (
              <>
                <Card className="flex flex-wrap items-center gap-5 p-6">
                  <Avatar src={img.ada} alt="" size={68} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[22px] leading-7 font-bold">{session.name}</p>
                    <p className="truncate text-[12px] text-gray">+234 {session.phone.replace(/^(\+234|0)\s*/, "")} · {session.email} · {stateName}</p>
                  </div>
                  <dl className="flex divide-x divide-line border-l border-line">
                    {[["Bookings", bookingCount], ["Reviews", session.reviewCount]].map(([label, value]) => (
                      <div key={label} className="flex flex-col-reverse items-center px-6">
                        <dt className="text-[11px] text-gray">{label}</dt>
                        <dd className="text-[20px] font-bold">{value}</dd>
                      </div>
                    ))}
                  </dl>
                  <Button variant="outline" size="lg" onClick={() => document.querySelector<HTMLInputElement>("#personal-info input")?.focus()}><Pencil />Edit profile</Button>
                </Card>
                <Addresses layout="grid" />
                <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
                  <Card className="p-6" id="personal-info"><h2 className="mb-4 text-[14px] font-bold">Personal info</h2><PersonalInfo /></Card>
                  <Card className="p-6"><h2 className="mb-1 text-[14px] font-bold">Notifications</h2><Preferences /></Card>
                </div>
              </>
            ) : current === "addresses" ? (
              <Addresses layout="grid" />
            ) : (
              <Card className="p-6">
                <h2 className="mb-2 text-[16px] font-bold">{TITLES[current]}</h2>
                {current === "payments" && <PaymentHistory />}
                {current === "notifications" && <Preferences />}
                {current === "security" && <Security />}
              </Card>
            )}
          </div>
        </div>
      </div>
      <LocationDialog open={location} onOpenChange={setLocation} />
    </>
  );
}
