"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { cn } from "cn";
import { ArrowLeft, House, IdCard, MapPin, ShieldCheck, Upload, type LucideIcon } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Chip } from "@/components/shared/controls";
import { FormField, type FieldRenderProps } from "@/components/shared/form";
import { BackButton, BottomBar } from "@/components/shared/mobile";
import { Card, IconTile, Note, StatusBadge } from "@/components/shared/ui";
import { DEMO_PROVIDER_ID } from "@/data/seed";
import { registrationSchema } from "@/lib/schemas";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { marketplaceActions } from "@/store/slices/marketplace";
import { sessionActions } from "@/store/slices/session";

type Values = z.infer<typeof registrationSchema>;
const CITIES = ["Lagos Island", "Lagos Mainland", "Ikeja"];

function DocumentField({ field, icon, title, detail }: { field: FieldRenderProps; icon: LucideIcon; title: string; detail: string }) {
  const input = useRef<HTMLInputElement>(null);
  const file = field.value as string;
  return (
    <Card className={cn("flex items-center gap-3 p-3.5", field["aria-invalid"] && "ring-1 ring-danger")}>
      <IconTile icon={icon} tone={file ? "success" : "neutral"} />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold">{title}</p>
        <p className="truncate text-[12px] text-gray">{file ? `${file} · uploaded` : detail}</p>
      </div>
      {file && <StatusBadge tone="success">Uploaded</StatusBadge>}
      <Button id={field.id} variant={file ? "ghost" : "soft"} size="xs" onClick={() => input.current?.click()} aria-label={`${file ? "Replace" : "Upload"} ${title}`}>
        {file ? "Replace" : <><Upload />Upload</>}
      </Button>
      <input
        ref={input}
        type="file"
        accept="image/*,application/pdf"
        hidden
        aria-label={title}
        onChange={(e) => {
          const picked = e.target.files?.[0];
          // Only the file name is kept; the document itself never leaves the device.
          if (picked && picked.size > 5_000_000) toast.error("Choose a file smaller than 5 MB.");
          else if (picked) field.onChange(picked.name.slice(0, 60));
          e.target.value = "";
        }}
      />
    </Card>
  );
}

export function RegisterScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const me = useAppSelector((s) => s.marketplace.providers.find((p) => p.id === DEMO_PROVIDER_ID))!;
  const areas = useAppSelector((s) => s.marketplace.areas);
  const states = useAppSelector((s) => s.marketplace.states);
  const mine = useAppSelector((s) => s.session.provider.areas);
  const [step, setStep] = useState(1);
  const { control, handleSubmit, trigger, formState } = useForm<Values>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      fullName: me.name,
      business: me.business,
      phone: me.phone.replace(/^\+234\s*/, ""),
      state: "Lagos",
      city: CITIES[0],
      areas: mine,
      idDocument: "",
      addressDocument: "",
    },
  });

  const submit = handleSubmit((v) => {
    const now = new Date().toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
    dispatch(
      marketplaceActions.updateProvider({
        id: DEMO_PROVIDER_ID,
        changes: {
          name: v.fullName,
          business: v.business,
          phone: `+234 ${v.phone.replace(/^(\+?234|0)\s*/, "")}`,
          areas: v.areas,
          status: "pending",
          note: "2 documents to review",
          submittedAt: now,
          documents: [
            { name: "Government ID", file: v.idDocument },
            { name: "Proof of address", file: v.addressDocument },
          ],
          adminNote: "",
        },
      }),
    );
    dispatch(sessionActions.updateProviderSettings({ areas: v.areas }));
    toast.success("Submitted for verification.");
    router.push("/provider/verification");
  });

  async function next() {
    if (await trigger(["fullName", "business", "phone"], { shouldFocus: true })) setStep(2);
  }

  return (
    <form noValidate onSubmit={(e) => { if (step === 1) { e.preventDefault(); next(); } else submit(e); }} className="flex flex-1 flex-col">
      <header className="grid grid-cols-[48px_minmax(0,1fr)_48px] items-center px-6 pt-4">
        {step === 1 ? <BackButton fallback="/" /> : <Button variant="outline" size="icon" className="border-line" aria-label="Previous step" onClick={() => setStep(1)}><ArrowLeft /></Button>}
        <h1 className="text-center text-[17px] font-bold">Become a provider</h1>
        <span className="text-right text-[12px] text-gray">{step} of 3</span>
      </header>
      <div className="flex gap-1.5 px-6 pt-3" aria-hidden>
        {[1, 2, 3].map((n) => <span key={n} className={cn("h-[3px] flex-1 rounded-full", n <= step ? "bg-teal" : "bg-line")} />)}
      </div>
      <div className="flex flex-col gap-4 px-6 pt-4 pb-6">
        {step === 1 ? (
          <>
            <div>
              <h2 className="text-[20px] leading-7 font-bold">Tell us about you</h2>
              <p className="text-[12px] text-gray">Customers see your name and business.</p>
            </div>
            <FormField control={control} name="fullName" label="Full name">{(f) => <Input {...f} autoComplete="name" />}</FormField>
            <FormField control={control} name="business" label="Business name">{(f) => <Input {...f} autoComplete="organization" />}</FormField>
            <FormField control={control} name="phone" label="Phone number">{(f) => <Input {...f} type="tel" autoComplete="tel" />}</FormField>
          </>
        ) : (
          <>
            <div>
              <h2 className="text-[20px] leading-7 font-bold">Where do you work?</h2>
              <p className="text-[12px] text-gray">Customers in these areas will see your services.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField control={control} name="state" label="State">
                {(f) => (
                  <Select value={f.value as string} onValueChange={f.onChange}>
                    <SelectTrigger id={f.id}><span className="flex items-center gap-2"><MapPin className="size-4 text-teal" /><SelectValue /></span></SelectTrigger>
                    <SelectContent position="popper">{states.map((s) => <SelectItem key={s.id} value={s.name} disabled={!s.live}>{s.name}{!s.live && " (soon)"}</SelectItem>)}</SelectContent>
                  </Select>
                )}
              </FormField>
              <FormField control={control} name="city" label="City">
                {(f) => (
                  <Select value={f.value as string} onValueChange={f.onChange}>
                    <SelectTrigger id={f.id}><SelectValue /></SelectTrigger>
                    <SelectContent position="popper">{CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                )}
              </FormField>
            </div>
            <FormField control={control} name="areas">
              {(f) => {
                const chosen = f.value as string[];
                return (
                  <fieldset id={f.id} className="flex flex-col gap-2">
                    <legend className="mb-2 text-[13px] font-semibold">Areas served <span className="font-normal text-subtle">({chosen.length} selected)</span></legend>
                    <div className="flex flex-wrap gap-2">
                      {areas.map((a) => (
                        <Chip key={a} tone="teal" selected={chosen.includes(a)} onClick={() => f.onChange(chosen.includes(a) ? chosen.filter((x) => x !== a) : [...chosen, a])}>{a}</Chip>
                      ))}
                    </div>
                  </fieldset>
                );
              }}
            </FormField>
            <h3 className="text-[13px] font-semibold">Verification documents</h3>
            <FormField control={control} name="idDocument">{(f) => <DocumentField field={f} icon={IdCard} title="Government ID" detail="NIN slip, passport or licence" />}</FormField>
            <FormField control={control} name="addressDocument">{(f) => <DocumentField field={f} icon={House} title="Proof of address" detail="Utility bill, last 3 months" />}</FormField>
            <Note icon={ShieldCheck} tone="amber">An admin reviews every provider before your profile goes live.</Note>
          </>
        )}
      </div>
      <BottomBar>
        <Button type="submit" size="xl" className="w-full" disabled={formState.isSubmitting}>{step === 1 ? "Continue" : "Submit for verification"}</Button>
      </BottomBar>
    </form>
  );
}
