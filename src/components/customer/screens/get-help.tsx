"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { cn } from "cn";
import { Info } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Textarea } from "@/components/ui/textarea";
import { Segmented } from "@/components/shared/controls";
import { FormField, type FieldRenderProps } from "@/components/shared/form";
import { BottomBar, PageHeader } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { PhotoPicker } from "@/components/shared/photo-picker";
import { Card, Note, Photo } from "@/components/shared/ui";
import { cancelSchema, complaintSchema } from "@/lib/schemas";
import type { Booking } from "@/lib/types";
import { cancelBooking, submitComplaint } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useProvider } from "../service-cards";

const COMPLAINTS = ["Provider did not show up", "Work was incomplete or poor", "Damage to property", "Something else"];
const CANCELLATIONS = ["Plans changed", "Found another provider", "Provider asked to cancel", "Something else"];

function Reasons({ field, options, label }: { field: FieldRenderProps; options: string[]; label: string }) {
  const value = field.value as string;
  return (
    <RadioGroup id={field.id} value={value} onValueChange={field.onChange} aria-label={label} aria-invalid={field["aria-invalid"]} className="gap-2">
      {options.map((o) => (
        <label key={o} className={cn("flex cursor-pointer items-center gap-3 rounded-[14px] border px-4 py-3.5 text-[13px] font-medium", value === o ? "border-teal bg-teal-50" : "border-line bg-white")}>
          <RadioGroupItem value={o} />
          {o}
        </label>
      ))}
    </RadioGroup>
  );
}

function CancelForm({ booking }: { booking: Booking }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { control, handleSubmit, formState } = useForm<z.infer<typeof cancelSchema>>({
    resolver: zodResolver(cancelSchema),
    defaultValues: { reason: "", details: "" },
  });
  const allowed = ["requested", "quoted", "scheduled"].includes(booking.status);

  if (!allowed) {
    return (
      <div className="px-6 pb-6">
        <Note icon={Info} tone="amber">
          {booking.status === "cancelled"
            ? "This booking is already cancelled."
            : "A booking can't be cancelled once work has started. Submit a complaint and our support team will help."}
        </Note>
      </div>
    );
  }

  const submit = handleSubmit((v) => {
    dispatch(cancelBooking(booking.id, v.details ? `${v.reason}: ${v.details}` : v.reason));
    toast.success(`Booking ${booking.id} cancelled.`);
    router.push("/bookings");
  });
  const button = <Button type="submit" variant="navy" size="xl" className="w-full" disabled={formState.isSubmitting}>Cancel booking</Button>;

  return (
    <form noValidate onSubmit={submit} className="flex flex-1 flex-col">
      <div className="flex flex-col gap-4 px-6 pb-6">
        <FormField control={control} name="reason" label="Why are you cancelling?">
          {(field) => <Reasons field={field} options={CANCELLATIONS} label="Cancellation reason" />}
        </FormField>
        <FormField control={control} name="details" label="Anything else?" optional="optional">
          {(field) => <Textarea {...field} maxLength={500} />}
        </FormField>
        <div className="hidden lg:block">{button}</div>
      </div>
      <BottomBar className="lg:hidden">{button}</BottomBar>
    </form>
  );
}

function ComplaintForm({ booking }: { booking: Booking }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { control, handleSubmit, formState } = useForm<z.infer<typeof complaintSchema>>({
    resolver: zodResolver(complaintSchema),
    defaultValues: { reason: "", details: "", photos: [] },
  });
  const submit = handleSubmit((v) => {
    const id = dispatch(submitComplaint({ bookingId: booking.id, reason: v.reason, details: v.details, photo: v.photos[0] }));
    toast.success(`Complaint ${id} submitted. We'll reply by email and in-app.`);
    router.push(`/bookings/${booking.id}`);
  });
  const button = <Button type="submit" variant="navy" size="xl" className="w-full shadow-cta" disabled={formState.isSubmitting}>Submit complaint</Button>;
  const caption = <p className="pt-2.5 text-center text-[11px] text-gray">Our support team replies by email and in-app.</p>;

  return (
    <form noValidate onSubmit={submit} className="flex flex-1 flex-col">
      <div className="flex flex-col gap-4 px-6 pb-6">
        <FormField control={control} name="reason" label="What went wrong?">
          {(field) => <Reasons field={field} options={COMPLAINTS} label="Complaint reason" />}
        </FormField>
        <FormField control={control} name="details" label="Tell us more">
          {(field) => <Textarea {...field} maxLength={500} placeholder="Describe what happened." />}
        </FormField>
        <FormField control={control} name="photos" label="Add photos as evidence" optional="optional">
          {(field) => <PhotoPicker id={field.id} value={field.value} onChange={field.onChange} max={4} addLabel="Photo" size={72} />}
        </FormField>
        <div className="hidden lg:block">{button}{caption}</div>
      </div>
      <BottomBar className="lg:hidden">{button}{caption}</BottomBar>
    </form>
  );
}

export function GetHelpScreen({ bookingId, initial }: { bookingId: string; initial: "cancel" | "complaint" }) {
  const booking = useAppSelector((s) => s.bookings.items.find((b) => b.id === bookingId));
  const provider = useProvider(booking?.providerId ?? "");
  const [tab, setTab] = useState(initial);
  if (!booking || !provider) return <Missing what="Booking" href="/bookings" action="My bookings" />;

  return (
    <div className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-[560px] lg:py-8">
      <PageHeader title="Get help" back={`/bookings/${bookingId}`} />
      <div className="flex flex-1 flex-col lg:flex-none lg:rounded-[24px] lg:bg-white lg:pt-6 lg:shadow-card">
        <div className="flex flex-col gap-4 px-6 pt-1 pb-4">
          <Segmented label="Type of help" value={tab} onChange={setTab} options={[{ value: "cancel", label: "Cancel booking" }, { value: "complaint", label: "Submit a complaint" }]} />
          <Card className="flex items-center gap-3 p-3">
            <div className="relative size-11 shrink-0 overflow-hidden rounded-[12px]"><Photo src={booking.image} alt="" sizes="44px" /></div>
            <Link href={`/bookings/${booking.id}`} className="min-w-0">
              <span className="block truncate text-[13px] font-semibold">{booking.title}</span>
              <span className="block truncate text-[12px] text-gray">{booking.id} · {provider.name}</span>
            </Link>
          </Card>
        </div>
        {tab === "cancel" ? <CancelForm booking={booking} /> : <ComplaintForm booking={booking} />}
      </div>
    </div>
  );
}
