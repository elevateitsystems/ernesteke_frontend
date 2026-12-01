"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { cn } from "cn";
import { BadgeCheck, Building2, House, Info, Send } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Chip } from "@/components/shared/controls";
import { FormField } from "@/components/shared/form";
import { BottomBar, PageHeader } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { PhotoPicker } from "@/components/shared/photo-picker";
import { Avatar, Card, Detail, Note, Rating } from "@/components/shared/ui";
import { DATE_OPTIONS, TIME_OPTIONS } from "@/data/seed";
import { quoteRequestSchema } from "@/lib/schemas";
import { requestQuote } from "@/store/actions";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useProvider } from "../service-cards";

type Values = z.infer<typeof quoteRequestSchema>;

export function RequestQuoteScreen({ serviceId }: { serviceId: string }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const service = useAppSelector((s) => s.marketplace.services.find((x) => x.id === serviceId));
  const provider = useProvider(service?.providerId ?? "");
  const addresses = useAppSelector((s) => s.session.addresses);
  const [picking, setPicking] = useState(false);
  const { control, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(quoteRequestSchema),
    defaultValues: {
      description: "",
      photos: [],
      addressId: (addresses.find((a) => a.isDefault) ?? addresses[0])?.id ?? "",
      date: DATE_OPTIONS[1].value,
      time: TIME_OPTIONS[1],
    },
  });
  const [addressId, date, time] = useWatch({ control, name: ["addressId", "date", "time"] });
  const address = addresses.find((a) => a.id === addressId);

  if (!service || !provider) return <Missing what="Service" href="/services" action="Browse services" />;

  const submit = handleSubmit((values) => {
    const chosen = addresses.find((a) => a.id === values.addressId);
    if (!chosen) return toast.error("Choose a service address.");
    const id = dispatch(requestQuote({ serviceId, description: values.description, photos: values.photos, address: chosen.line, area: chosen.area, date: values.date, time: values.time }));
    if (!id) return;
    toast.success(`Request ${id} sent to ${provider.name}.`);
    router.push(`/messages/${provider.id}`);
  });

  const sendButton = (
    <Button type="submit" size="xl" className="w-full" disabled={formState.isSubmitting}><Send />Send request</Button>
  );

  return (
    <form noValidate onSubmit={submit} className="flex flex-1 flex-col lg:mx-auto lg:w-full lg:max-w-[1248px] lg:px-6 lg:pt-7 lg:pb-16">
      <PageHeader title="Request a quote" back={`/services/${serviceId}`} className="lg:hidden" />
      <div className="hidden flex-col gap-4 lg:flex">
        <Breadcrumbs items={[{ label: service.title, href: `/services/${serviceId}` }, { label: "Request a quote" }]} />
        <h1 className="text-[32px] leading-10 font-extrabold tracking-[-0.64px]">Request a quote</h1>
      </div>

      <div className="flex flex-col gap-5 px-6 pt-2 pb-6 lg:grid lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-8 lg:px-0 lg:pt-6">
        <Card className="flex items-center gap-3 p-3.5 lg:hidden">
          <Avatar src={provider.avatar} alt="" size={40} />
          <div className="flex-1">
            <p className="text-[13px] font-semibold">{service.title}</p>
            <p className="text-[12px] text-gray">{provider.name} · {service.areas[0]}</p>
          </div>
          <BadgeCheck className="size-5 fill-teal text-white" />
        </Card>

        <div className="flex min-w-0 flex-col gap-5 lg:rounded-[20px] lg:bg-white lg:p-7 lg:shadow-card">
          <FormField control={control} name="description" label="Describe the job">
            {(field) => <Textarea {...field} rows={4} maxLength={600} placeholder="e.g. 3-bedroom flat, 2 bathrooms. Need a full clean before guests arrive, especially kitchen and floors." />}
          </FormField>
          <FormField control={control} name="photos" label="Photos" optional="optional, up to 6">
            {(field) => <PhotoPicker id={field.id} value={field.value} onChange={field.onChange} />}
          </FormField>
          <FormField control={control} name="addressId" label="Service address">
            {(field) => (
              <div className="flex items-center gap-3 rounded-[14px] border border-line bg-white px-4 py-3">
                {address?.id === "office" ? <Building2 className="size-5 text-teal" /> : <House className="size-5 text-teal" />}
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold">{address?.label ?? "No address saved"}</p>
                  <p className="truncate text-[12px] text-gray">{address?.line ?? "Add one to continue"}</p>
                </div>
                <Button variant="link" size="inline" aria-describedby={field["aria-describedby"]} onClick={() => setPicking(true)}>Change</Button>
                <Dialog open={picking} onOpenChange={setPicking}>
                  <DialogContent>
                    <DialogTitle>Choose an address</DialogTitle>
                    <DialogDescription className="sr-only">Pick where the job will take place</DialogDescription>
                    <ul className="flex flex-col gap-2.5">
                      {addresses.map((a) => (
                        <li key={a.id}>
                          <button type="button" aria-pressed={a.id === field.value} onClick={() => { field.onChange(a.id); setPicking(false); }} className={cn("w-full rounded-[14px] border px-4 py-3 text-left", a.id === field.value ? "border-teal bg-teal-50" : "border-line hover:border-teal-200")}>
                            <span className="block text-[13px] font-semibold">{a.label}</span>
                            <span className="block text-[12px] text-gray">{a.line}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    <Button variant="soft" size="lg" onClick={() => router.push("/profile/addresses")}>Manage addresses</Button>
                  </DialogContent>
                </Dialog>
              </div>
            )}
          </FormField>
          <FormField control={control} name="date" label="Preferred date">
            {(field) => (
              <div id={field.id} role="radiogroup" aria-label="Preferred date" className="grid grid-cols-5 gap-2 lg:grid-cols-7 lg:gap-3">
                {DATE_OPTIONS.map((d, i) => {
                  const on = field.value === d.value;
                  return (
                    <button key={d.value} type="button" role="radio" aria-checked={on} aria-label={d.value} onClick={() => field.onChange(d.value)} className={cn("flex h-16 flex-col items-center justify-center rounded-[16px] border outline-none focus-visible:ring-4 focus-visible:ring-teal/30", on ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-teal-200", i >= 5 && "hidden lg:flex")}>
                      <span className={cn("text-[11px]", on ? "text-white/70" : "text-gray")}>{d.weekday}</span>
                      <span className="text-[17px] leading-6 font-bold">{d.day}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </FormField>
          <FormField control={control} name="time" label="Preferred time" className="hidden lg:flex">
            {(field) => (
              <div id={field.id} className="flex flex-wrap gap-2">
                {TIME_OPTIONS.map((t) => <Chip key={t} selected={field.value === t} onClick={() => field.onChange(t)}>{t}</Chip>)}
              </div>
            )}
          </FormField>
        </div>

        <aside className="hidden flex-col gap-4 lg:sticky lg:top-[100px] lg:flex">
          <Card className="flex flex-col gap-4 p-5">
            <p className="text-[12px] font-bold">Your provider</p>
            <div className="flex items-center gap-3">
              <Avatar src={provider.avatar} alt="" size={48} />
              <div className="flex-1">
                <p className="text-[14px] font-semibold">{provider.name}</p>
                <p className="flex items-center gap-1 text-[12px] text-gray"><Rating value={provider.rating} count={provider.reviewCount} />· {service.areas[0]}</p>
              </div>
              <BadgeCheck className="size-5 fill-teal text-white" />
            </div>
            <dl className="flex flex-col gap-3 border-t border-line pt-4">
              <Detail label="Service">{service.title}</Detail>
              <Detail label="Date">{date} · {time}</Detail>
              <Detail label="Address">{address?.area ?? "—"}</Detail>
            </dl>
          </Card>
          <Note icon={Info}>Sending a request is free. You&apos;ll get an official quotation in chat and nothing is charged until the job is done.</Note>
          {sendButton}
        </aside>
      </div>
      <BottomBar className="lg:hidden">{sendButton}</BottomBar>
    </form>
  );
}
