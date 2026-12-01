"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { cn } from "cn";
import { Star } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Chip } from "@/components/shared/controls";
import { FormField } from "@/components/shared/form";
import { BottomBar, PageHeader } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { PhotoPicker } from "@/components/shared/photo-picker";
import { Avatar, EmptyState } from "@/components/shared/ui";
import { firstName } from "@/lib/format";
import { reviewSchema } from "@/lib/schemas";
import { submitReview } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useProvider } from "../service-cards";

type Values = z.infer<typeof reviewSchema>;
const LABELS = ["Tap a star to rate", "Poor", "Fair", "Good", "Very good", "Excellent!"];
const TAGS = ["On time", "Very thorough", "Friendly", "Good value", "Left it spotless"];

export function ReviewScreen({ bookingId }: { bookingId: string }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const booking = useAppSelector((s) => s.bookings.items.find((b) => b.id === bookingId));
  const provider = useProvider(booking?.providerId ?? "");
  const { control, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(reviewSchema),
    defaultValues: { rating: 0, tags: [], text: "", photos: [] },
  });
  if (!booking || !provider) return <Missing what="Booking" href="/bookings" action="My bookings" />;

  if (booking.status !== "completed" || booking.rated) {
    return (
      <div className="flex flex-1 flex-col">
        <PageHeader title="Rate your service" back="/bookings" />
        <EmptyState
          icon={Star}
          title={booking.rated ? "Thanks for your review" : "Not ready to review"}
          body={booking.rated ? "Your rating has been shared with the provider." : "You can rate a service once it's completed and paid."}
        >
          <Button asChild variant="flat"><Link href="/bookings">My bookings</Link></Button>
        </EmptyState>
      </div>
    );
  }

  const submit = handleSubmit((values) => {
    const text = [values.text, values.tags.join(", ")].filter(Boolean).join(" · ") || "Rated without a comment.";
    dispatch(submitReview({ bookingId, rating: values.rating, text }));
    toast.success("Review submitted. Thank you!");
    router.push("/bookings");
  });
  const button = <Button type="submit" size="xl" className="w-full" disabled={formState.isSubmitting}>Submit review</Button>;

  return (
    <form noValidate onSubmit={submit} className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-[560px] lg:py-8">
      <PageHeader title="Rate your service" back={`/bookings/${bookingId}`} right={<Link href="/bookings" className="text-[13px] text-gray hover:text-navy">Later</Link>} />
      <div className="flex flex-col gap-4 px-6 pt-2 pb-6 lg:rounded-[24px] lg:bg-white lg:p-8 lg:shadow-card">
        <div className="flex flex-col items-center gap-1 text-center">
          <Avatar src={provider.avatar} alt="" size={88} verified />
          <h2 className="mt-2 text-[20px] leading-7 font-bold">How was {firstName(provider.name)}?</h2>
          <p className="text-[12px] text-gray">{booking.title} · {booking.date}</p>
        </div>
        <FormField control={control} name="rating" className="items-center">
          {(field) => {
            const value = field.value as number;
            return (
              <>
                <div role="radiogroup" aria-label="Star rating" className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => field.onChange(n)} className="rounded-lg p-0.5 outline-none focus-visible:ring-4 focus-visible:ring-teal/30">
                      <Star className={cn("size-9 transition", n <= value ? "fill-amber text-amber" : "text-dot")} />
                    </button>
                  ))}
                </div>
                <p className="text-[13px] font-semibold text-teal" aria-live="polite">{LABELS[value]}</p>
              </>
            );
          }}
        </FormField>
        <FormField control={control} name="tags" label="What went well?">
          {(field) => {
            const value = field.value as string[];
            return (
              <div id={field.id} className="flex flex-wrap gap-2">
                {TAGS.map((t) => (
                  <Chip key={t} tone="teal" selected={value.includes(t)} onClick={() => field.onChange(value.includes(t) ? value.filter((x) => x !== t) : [...value, t])}>{t}</Chip>
                ))}
              </div>
            );
          }}
        </FormField>
        <FormField control={control} name="text" label="Write a review">
          {(field) => <Textarea {...field} maxLength={500} placeholder="What should others know about this service?" />}
        </FormField>
        <FormField control={control} name="photos">
          {(field) => <PhotoPicker id={field.id} value={field.value} onChange={field.onChange} max={4} addLabel="Photo" size={72} />}
        </FormField>
        <div className="hidden lg:block">{button}</div>
      </div>
      <BottomBar className="lg:hidden">{button}</BottomBar>
    </form>
  );
}
