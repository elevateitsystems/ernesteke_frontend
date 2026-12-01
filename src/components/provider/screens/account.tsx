"use client";

/** Reviews and "Profile & areas". The design links to these but has no screens, so they reuse its components. */
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { ChevronRight, RefreshCw, ShieldCheck, Star } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Chip } from "@/components/shared/controls";
import { EXPERIENCES, useResetDemo } from "@/components/shared/demo-menu";
import { FormField } from "@/components/shared/form";
import { PageHeader } from "@/components/shared/mobile";
import { Avatar, Card, EmptyState, IconTile, StatusBadge, Stars } from "@/components/shared/ui";
import { DEMO_PROVIDER_ID } from "@/data/seed";
import { providerProfileSchema } from "@/lib/schemas";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { marketplaceActions } from "@/store/slices/marketplace";
import { sessionActions } from "@/store/slices/session";
import { useProviderData } from "../data";
import { ProviderPage, useAvailability } from "../shell";

export function ReviewsScreen() {
  const { me } = useProviderData();
  const reviews = useAppSelector((s) => s.marketplace.reviews).filter((r) => r.providerId === DEMO_PROVIDER_ID && !r.hidden);
  return (
    <>
      <PageHeader title="Reviews" back="/provider/profile" className="lg:hidden" />
      <ProviderPage title="Reviews" subtitle="What customers say about your work.">
        <Card className="flex items-center gap-4 p-5 lg:max-w-[720px]">
          <span className="text-[40px] leading-none font-extrabold">{me.rating.toFixed(1)}</span>
          <div>
            <Stars value={Math.round(me.rating)} size={18} />
            <p className="text-[12px] text-gray">{me.reviewCount} reviews</p>
          </div>
        </Card>
        <Card className="px-5 lg:max-w-[720px]">
          {!reviews.length && <EmptyState icon={Star} title="No written reviews yet" />}
          <ul className="divide-y divide-line">
            {reviews.map((r) => (
              <li key={r.id} className="flex gap-3 py-4">
                <Avatar src={r.authorAvatar} alt="" size={40} />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3"><span className="text-[13px] font-semibold">{r.author}</span><span className="text-[11px] text-subtle">{r.when}</span></div>
                  <Stars value={r.rating} />
                  <p className="mt-1 text-[13px] leading-5 break-words text-ink">{r.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </ProviderPage>
    </>
  );
}

function ProfileForm() {
  const dispatch = useAppDispatch();
  const { me } = useProviderData();
  const areas = useAppSelector((s) => s.marketplace.areas);
  const mine = useAppSelector((s) => s.session.provider.areas);
  const { control, handleSubmit, reset, formState } = useForm<z.infer<typeof providerProfileSchema>>({
    resolver: zodResolver(providerProfileSchema),
    defaultValues: { business: me.business, phone: me.phone.replace(/^\+234\s*/, ""), areas: mine },
  });
  return (
    <form
      noValidate
      className="flex flex-col gap-4"
      onSubmit={handleSubmit((v) => {
        const phone = `+234 ${v.phone.replace(/^(\+?234|0)\s*/, "")}`;
        dispatch(marketplaceActions.updateProvider({ id: me.id, changes: { business: v.business, phone, areas: v.areas } }));
        dispatch(sessionActions.updateProviderSettings({ areas: v.areas }));
        reset(v);
        toast.success("Profile saved.");
      })}
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField control={control} name="business" label="Business name">{(f) => <Input {...f} autoComplete="organization" />}</FormField>
        <FormField control={control} name="phone" label="Phone">{(f) => <Input {...f} type="tel" autoComplete="tel" />}</FormField>
      </div>
      <FormField control={control} name="areas" label="Areas served">
        {(f) => {
          const chosen = f.value as string[];
          return (
            <div id={f.id} className="flex flex-wrap gap-2">
              {areas.map((a) => (
                <Chip key={a} tone="teal" selected={chosen.includes(a)} onClick={() => f.onChange(chosen.includes(a) ? chosen.filter((x) => x !== a) : [...chosen, a])}>{a}</Chip>
              ))}
            </div>
          );
        }}
      </FormField>
      <Button type="submit" size="lg" className="self-start" disabled={!formState.isDirty}>Save changes</Button>
    </form>
  );
}

export function ProviderProfileScreen() {
  const { me } = useProviderData();
  const availability = useAvailability();
  const reset = useResetDemo();
  const status = me.status === "verified" ? { tone: "success" as const, label: "Verified" } : me.status === "pending" ? { tone: "warning" as const, label: "In review" } : { tone: "danger" as const, label: me.status === "suspended" ? "Suspended" : "Rejected" };
  const links = [
    { href: "/provider/verification", label: "Verification status", detail: status.label, icon: ShieldCheck },
    { href: "/provider/reviews", label: "Reviews", detail: `${me.rating.toFixed(1)} from ${me.reviewCount} reviews`, icon: Star },
    ...EXPERIENCES.filter((e) => e.id !== "provider").map((e) => ({ href: e.href, label: e.label, detail: `Demo · ${e.detail}`, icon: e.icon })),
  ];
  return (
    <>
      <PageHeader title="Profile & areas" back={false} className="lg:hidden" />
      <ProviderPage title="Profile & areas" subtitle="Your business details and where you work.">
        <div className="grid grid-cols-1 items-start gap-4 xl:max-w-[1100px] xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <div className="flex flex-col gap-4">
            <Card className="flex items-center gap-4 p-5">
              <Avatar src={me.avatar} alt="" size={64} verified={me.status === "verified"} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[18px] font-bold">{me.name}</p>
                <p className="truncate text-[12px] text-gray">{me.business} · {me.phone}</p>
              </div>
              <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
            </Card>
            <Card className="p-5"><ProfileForm /></Card>
          </div>
          <div className="flex flex-col gap-4">
            <Card className="p-5">
              <label className="flex cursor-pointer items-center justify-between gap-4">
                <span><span className="block text-[14px] font-bold">Available for requests</span><span className="block text-[12px] text-gray">{availability.caption}</span></span>
                <Switch checked={availability.available} onCheckedChange={availability.set} />
              </label>
            </Card>
            <Card className="px-4">
              <ul className="divide-y divide-line">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link href={l.href} className="flex items-center gap-3 py-3">
                      <IconTile icon={l.icon} />
                      <span className="min-w-0 flex-1"><span className="block text-[13px] font-semibold">{l.label}</span><span className="block truncate text-[12px] text-gray">{l.detail}</span></span>
                      <ChevronRight className="size-4 text-subtle" />
                    </Link>
                  </li>
                ))}
                <li>
                  <button type="button" onClick={reset} className="flex w-full items-center gap-3 py-3 text-left">
                    <IconTile icon={RefreshCw} tone="neutral" />
                    <span className="text-[13px] font-semibold">Reset demo data</span>
                  </button>
                </li>
              </ul>
            </Card>
          </div>
        </div>
      </ProviderPage>
    </>
  );
}
