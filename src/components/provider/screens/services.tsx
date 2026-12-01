"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { Info, Layers, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_ICONS } from "@/components/shared/category-icon";
import { Chip } from "@/components/shared/controls";
import { ConfirmDialog } from "@/components/shared/dialogs";
import { FormField } from "@/components/shared/form";
import { BottomBar, PageHeader } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { PhotoPicker } from "@/components/shared/photo-picker";
import { Card, EmptyState, Note, Photo, StatusBadge } from "@/components/shared/ui";
import { ServiceTile } from "@/components/customer/service-cards";
import { DEMO_PROVIDER_ID, img } from "@/data/seed";
import { uid } from "@/lib/format";
import { serviceSchema } from "@/lib/schemas";
import type { Service, ServiceKind } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { marketplaceActions } from "@/store/slices/marketplace";
import { ProviderPage } from "../shell";

export function ServiceListScreen() {
  const dispatch = useAppDispatch();
  const services = useAppSelector((s) => s.marketplace.services).filter((s) => s.providerId === DEMO_PROVIDER_ID);
  const add = <Button asChild size="lg"><Link href="/provider/services/new"><Plus />Add service</Link></Button>;
  return (
    <>
      <PageHeader title="My services" back={false} className="lg:hidden" right={<Button asChild variant="flat" size="icon"><Link href="/provider/services/new" aria-label="Add service"><Plus /></Link></Button>} />
      <ProviderPage title="My services" subtitle="What customers can request from you. There are no fixed prices." actions={add}>
        {!services.length && <Card><EmptyState icon={Layers} title="No services yet" body="Add a service so customers can request quotes.">{add}</EmptyState></Card>}
        <ul className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2 lg:pt-0 xl:grid-cols-3">
          {services.map((s) => (
            <li key={s.id}>
              <Card className="flex h-full flex-col overflow-hidden">
                <div className="relative h-[150px] bg-surface">
                  <Photo src={s.image} alt="" />
                  <StatusBadge tone={s.published ? "success" : "neutral"} className="absolute top-3 left-3">{s.published ? "Published" : "Draft"}</StatusBadge>
                </div>
                <div className="flex flex-1 flex-col gap-1.5 p-4">
                  <h2 className="text-[15px] font-semibold">{s.title}</h2>
                  <p className="text-[12px] text-gray">{s.areas.join(", ")}</p>
                  <p className="line-clamp-2 text-[12px] leading-[18px] text-gray">{s.description}</p>
                  <div className="mt-auto flex items-center gap-2 pt-3">
                    <Button asChild variant="outline" size="sm" className="flex-1"><Link href={`/provider/services/${s.id}`}>Edit</Link></Button>
                    <Button
                      variant="soft"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        dispatch(marketplaceActions.saveService({ ...s, published: !s.published }));
                        toast.success(s.published ? "Service hidden from customers." : "Service published.");
                      }}
                    >
                      {s.published ? "Unpublish" : "Publish"}
                    </Button>
                    <ConfirmDialog title="Delete this service?" description={`“${s.title}” will be removed from search.`} confirmLabel="Delete" destructive onConfirm={() => { dispatch(marketplaceActions.removeService(s.id)); toast("Service deleted."); }}>
                      <Button variant="danger" size="icon" className="size-9" aria-label={`Delete ${s.title}`}><Trash2 className="size-4" /></Button>
                    </ConfirmDialog>
                  </div>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </ProviderPage>
    </>
  );
}

const kindOf = (title: string): ServiceKind =>
  /office|workspace/i.test(title) ? "office" : /move/i.test(title) ? "move" : /deep|kitchen|bath/i.test(title) ? "deep" : "home";

type Values = z.infer<typeof serviceSchema>;

function ServiceForm({ service }: { service?: Service }) {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { categories, areas } = useAppSelector((s) => s.marketplace);
  const me = useAppSelector((s) => s.marketplace.providers.find((p) => p.id === DEMO_PROVIDER_ID))!;
  const myAreas = useAppSelector((s) => s.session.provider.areas);
  const { control, handleSubmit, getValues, formState } = useForm<Values>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      title: service?.title ?? "",
      category: service?.category ?? "Cleaning",
      description: service?.description ?? "",
      photos: service ? [service.image] : [],
      areas: service?.areas ?? myAreas.slice(0, 3),
    },
  });
  const values = useWatch({ control }) as Values;

  const build = (v: Values, published: boolean): Service => ({
    id: service?.id ?? uid("service"),
    providerId: DEMO_PROVIDER_ID,
    kind: kindOf(v.title),
    category: v.category,
    title: v.title.trim() || "Untitled service",
    description: v.description,
    image: v.photos[0] ?? img.kitchen,
    areas: v.areas,
    rating: service?.rating ?? me.rating,
    reviewCount: service?.reviewCount ?? 0,
    includes: service?.includes ?? ["Scope agreed in your quotation"],
    published,
  });

  const publish = handleSubmit((v) => {
    dispatch(marketplaceActions.saveService(build(v, true)));
    toast.success("Service published. Customers can now request quotes.");
    router.push("/provider/services");
  });

  /** Drafts only need a title; everything else is checked on publish. */
  function saveDraft() {
    const v = getValues();
    if (v.title.trim().length < 4) return toast.error("Enter a service title to save a draft.");
    dispatch(marketplaceActions.saveService(build(v, false)));
    toast.success("Draft saved.");
    router.push("/provider/services");
  }

  const buttons = (
    <div className="flex gap-3 lg:justify-end">
      <Button variant="outline" size="xl" className="flex-1 shadow-cta lg:flex-none lg:px-8 lg:shadow-none" onClick={saveDraft}>Save draft</Button>
      <Button type="submit" size="xl" className="flex-1 lg:flex-none lg:px-8" disabled={formState.isSubmitting}>{service?.published ? "Save changes" : "Publish service"}</Button>
    </div>
  );

  return (
    <form noValidate onSubmit={publish} className="flex flex-1 flex-col lg:flex-none">
      <div className="flex flex-col gap-4 px-6 pt-1 pb-6 lg:grid lg:max-w-[1244px] lg:grid-cols-[minmax(0,1fr)_300px] lg:items-start lg:gap-5 lg:px-8 lg:py-0 lg:pb-10">
        <div className="flex min-w-0 flex-col gap-4 lg:rounded-[20px] lg:bg-white lg:p-6 lg:shadow-card">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
            <FormField control={control} name="title" label="Service title">{(f) => <Input {...f} maxLength={60} placeholder="Deep home cleaning" />}</FormField>
            <FormField control={control} name="category" label="Category">
              {(f) => (
                <Select value={f.value as string} onValueChange={f.onChange}>
                  <SelectTrigger id={f.id}><SelectValue /></SelectTrigger>
                  <SelectContent position="popper">
                    {categories.filter((c) => c.id !== "more").map((c) => {
                      const Icon = CATEGORY_ICONS[c.icon];
                      return (
                        <SelectItem key={c.id} value={c.name} disabled={!c.live}>
                          <Icon className="size-4 text-teal" />{c.name}
                          <StatusBadge tone={c.live ? "success" : "neutral"} dot={false}>{c.live ? "Live" : "Soon"}</StatusBadge>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              )}
            </FormField>
          </div>
          <FormField control={control} name="description" label="Description">
            {(f) => <Textarea {...f} maxLength={600} rows={4} placeholder="What does the service cover? What do you bring?" />}
          </FormField>
          <FormField control={control} name="photos" label="Photos" optional="up to 8; the first is the cover">
            {(f) => <PhotoPicker id={f.id} value={f.value} onChange={f.onChange} max={8} addLabel="Add" />}
          </FormField>
          <FormField control={control} name="areas" label="Areas for this service">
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
          <Note icon={Info}>Alihome has no fixed prices. You&apos;ll send an official quotation for each job after chatting with the customer.</Note>
          <div className="hidden lg:block">{buttons}</div>
        </div>
        <aside className="hidden flex-col gap-2 lg:flex" aria-label="Customer preview">
          <p className="text-[12px] font-bold">Customer preview</p>
          <ServiceTile preview service={{ ...build(values, true), image: values.photos[0] ?? "" }} />
          <p className="text-center text-[11px] text-gray">This is how your service appears in search.</p>
        </aside>
      </div>
      <BottomBar className="lg:hidden">{buttons}</BottomBar>
    </form>
  );
}

export function ServiceEditorScreen({ serviceId }: { serviceId?: string }) {
  const service = useAppSelector((s) => s.marketplace.services.find((x) => x.id === serviceId && x.providerId === DEMO_PROVIDER_ID));
  if (serviceId && !service) return <Missing what="Service" href="/provider/services" action="My services" />;
  const title = service ? "Edit service" : "Add a service";
  return (
    <>
      <PageHeader title={title} back="/provider/services" className="lg:hidden" />
      <div className="hidden px-8 pt-7 pb-5 lg:block">
        <h1 className="text-[26px] leading-[34px] font-extrabold tracking-[-0.52px]">{title}</h1>
        <p className="text-[14px] text-gray">Describe what you offer. Customers request a quote; you set the amount per job.</p>
      </div>
      <ServiceForm key={serviceId ?? "new"} service={service} />
    </>
  );
}
