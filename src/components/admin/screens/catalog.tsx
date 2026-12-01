"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { cn } from "cn";
import { ImageUp, Info, MapPin, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { CATEGORY_ICONS } from "@/components/shared/category-icon";
import { ConfirmDialog } from "@/components/shared/dialogs";
import { FormField } from "@/components/shared/form";
import { PhotoPicker } from "@/components/shared/photo-picker";
import { Card, IconTile, Note, Photo, StatusBadge } from "@/components/shared/ui";
import { img } from "@/data/seed";
import { uid } from "@/lib/format";
import { bannerSchema, nameSchema } from "@/lib/schemas";
import type { Banner } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { marketplaceActions } from "@/store/slices/marketplace";
import { AdminPage } from "../ui";

export type CatalogFocus = "locations" | "services" | "banners";

/** One-field dialog used to add a state, area or category. */
function NameDialog({ title, label, existing, onSave, onClose }: { title: string; label: string; existing: string[]; onSave: (name: string) => void; onClose: () => void }) {
  const { control, handleSubmit, setError } = useForm<z.infer<typeof nameSchema>>({ resolver: zodResolver(nameSchema), defaultValues: { name: "" } });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>It is added switched off, ready for you to turn on.</DialogDescription>
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit(({ name }) => {
            if (existing.some((e) => e.toLowerCase() === name.toLowerCase())) return setError("name", { message: `${name} already exists` });
            onSave(name);
            onClose();
          })}
        >
          <FormField control={control} name="name" label={label}>{(f) => <Input {...f} />}</FormField>
          <Button type="submit" size="xl">Add</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const IMAGES = [
  [img.couple, "Couple at home"], [img.cleaner, "Cleaner"], [img.movein, "Empty room"], [img.living, "Living room"],
  [img.kitchen, "Kitchen"], [img.office, "Office"], [img.bathroom, "Bathroom"], [img.sofa, "Sofa"],
] as const;

function BannerDialog({ banner, initialImage, onClose }: { banner: Banner | null; initialImage?: string; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const { control, handleSubmit } = useForm<z.infer<typeof bannerSchema>>({
    resolver: zodResolver(bannerSchema),
    defaultValues: banner
      ? { title: banner.title, subtitle: banner.subtitle, image: banner.image, status: banner.status }
      : { title: "", subtitle: "", image: initialImage ?? "", status: "active" },
  });
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogTitle>{banner ? "Edit banner" : "New banner"}</DialogTitle>
        <DialogDescription>Active and scheduled banners show in the home carousel on phones and the web.</DialogDescription>
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={handleSubmit((v) => {
            dispatch(marketplaceActions.saveBanner({ badge: "Offer", cta: "See services", href: "/services", ...banner, ...v, id: banner?.id ?? uid("banner") }));
            toast.success(banner ? "Banner updated." : "Banner added.");
            onClose();
          })}
        >
          <FormField control={control} name="title" label="Title">{(f) => <Input {...f} maxLength={40} />}</FormField>
          <FormField control={control} name="subtitle" label="Short description">{(f) => <Input {...f} maxLength={70} />}</FormField>
          <FormField control={control} name="image" label="Image">
            {(f) => {
              const value = f.value as string;
              return (
                <div id={f.id} className="flex flex-col gap-2">
                  <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Choose an image">
                    {IMAGES.map(([src, alt]) => (
                      <button key={src} type="button" role="radio" aria-checked={value === src} aria-label={alt} onClick={() => f.onChange(src)} className={cn("relative aspect-[4/3] overflow-hidden rounded-[10px] ring-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-teal", value === src && "ring-2 ring-teal")}>
                        <Photo src={src} alt="" sizes="100px" />
                      </button>
                    ))}
                  </div>
                  <p className="text-[12px] text-gray">Or upload your own:</p>
                  <PhotoPicker value={value.startsWith("data:") ? [value] : []} onChange={(photos) => f.onChange(photos.at(-1) ?? "")} max={1} addLabel="Upload" size={72} />
                </div>
              );
            }}
          </FormField>
          <FormField control={control} name="status" label="Status">
            {(f) => (
              <Select value={f.value as string} onValueChange={f.onChange}>
                <SelectTrigger id={f.id}><SelectValue /></SelectTrigger>
                <SelectContent position="popper">
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="hidden">Hidden</SelectItem>
                </SelectContent>
              </Select>
            )}
          </FormField>
          <div className="flex gap-3">
            {banner && (
              <ConfirmDialog title="Delete this banner?" description="It will be removed from the home carousel." confirmLabel="Delete" destructive onConfirm={() => { dispatch(marketplaceActions.removeBanner(banner.id)); toast("Banner deleted."); onClose(); }}>
                <Button variant="danger" size="xl"><Trash2 />Delete</Button>
              </ConfirmDialog>
            )}
            <Button type="submit" size="xl" className="flex-1">Save banner</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const BANNER_STATUS = {
  active: { label: "Active", tone: "success" as const, detail: "Active · Home carousel" },
  scheduled: { label: "Scheduled", tone: "info" as const, detail: "Scheduled · Home carousel" },
  hidden: { label: "Hidden", tone: "neutral" as const, detail: "Not shown to customers" },
};

export function CatalogScreen({ focus }: { focus: CatalogFocus }) {
  const dispatch = useAppDispatch();
  const { states, areas, categories, banners } = useAppSelector((s) => s.marketplace);
  const [adding, setAdding] = useState<"state" | "area" | "category" | null>(null);
  const [banner, setBanner] = useState<{ banner: Banner | null; image?: string } | null>(null);
  // On narrow screens the section chosen in the menu comes first.
  const panel = (id: CatalogFocus) => cn("flex flex-col gap-3 p-5", focus === id && "order-first ring-2 ring-teal/40 xl:order-none");

  function toggleState(id: string) {
    const target = states.find((s) => s.id === id)!;
    if (target.live && states.filter((s) => s.live).length === 1) return toast.error("At least one state must stay live.");
    dispatch(marketplaceActions.toggleState(id));
    toast.success(`${target.name} is now ${target.live ? "hidden" : "live"}.`);
  }

  function dropBanner(file: File | undefined) {
    if (!file?.type.startsWith("image/")) return toast.error("Choose an image file.");
    if (file.size > 1_500_000) return toast.error("Choose an image smaller than 1.5 MB.");
    const reader = new FileReader();
    reader.onload = () => setBanner({ banner: null, image: String(reader.result) });
    reader.readAsDataURL(file);
  }

  return (
    <AdminPage title="Locations, categories & banners" subtitle="Control where Alihome is live, which services show, and the home carousel.">
      <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.1fr)]">
        <Card className={panel("locations")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold">States</h2>
            <Button variant="soft" size="xs" onClick={() => setAdding("state")}><Plus />Add state</Button>
          </div>
          <ul className="divide-y divide-line">
            {states.map((s) => (
              <li key={s.id} className="flex items-center gap-2.5 py-3">
                <IconTile icon={MapPin} tone={s.live ? "success" : "neutral"} className="size-9 rounded-[10px]" />
                <span className="min-w-0 flex-1"><span className="block text-[13px] font-semibold">{s.name}</span><span className="block text-[11px] text-gray">{s.detail}</span></span>
                <Switch checked={s.live} onCheckedChange={() => toggleState(s.id)} aria-label={`${s.name} live`} />
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-line pt-3">
            <h3 className="text-[13px] font-semibold">Lagos · Areas</h3>
            <Button variant="outline" size="xs" onClick={() => setAdding("area")}><Plus />Add area</Button>
          </div>
          <p className="text-[11px] text-gray">City: Lagos Island, Lagos Mainland, Ikeja…</p>
          <ul className="flex flex-wrap gap-2">
            {areas.map((a) => <li key={a} className="rounded-full border border-teal-200 bg-teal-50 px-3 py-1.5 text-[12px] font-semibold text-teal-700">{a}</li>)}
          </ul>
        </Card>

        <Card className={panel("services")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold">Service categories</h2>
            <Button variant="soft" size="xs" onClick={() => setAdding("category")}><Plus />Add category</Button>
          </div>
          <ul className="divide-y divide-line">
            {categories.filter((c) => c.id !== "more").map((c) => (
              <li key={c.id} className="flex items-center gap-2.5 py-3">
                <IconTile icon={CATEGORY_ICONS[c.icon]} tone={c.live ? "success" : "neutral"} className={cn("size-9 rounded-[10px]", c.live && "bg-brand-gradient text-white")} />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold">{c.name}</span>
                  <span className="block text-[11px] text-gray">{c.live ? `${c.providers} providers` : "Coming soon"}</span>
                </span>
                <StatusBadge tone={c.live ? "success" : "neutral"} dot={c.live}>{c.live ? "Live" : "Hidden"}</StatusBadge>
                <Switch
                  checked={c.live}
                  aria-label={`${c.name} live`}
                  onCheckedChange={(live) => {
                    dispatch(marketplaceActions.toggleCategory(c.id));
                    toast.success(`${c.name} is now ${live ? "live" : "hidden"}.`);
                  }}
                />
              </li>
            ))}
          </ul>
          <Note icon={Info}>Turn a category on when providers are ready. It appears in the app instantly.</Note>
        </Card>

        <Card className={panel("banners")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold">Promo banners</h2>
            <Button variant="flat" size="xs" onClick={() => setBanner({ banner: null })}><Upload />Upload banner</Button>
          </div>
          <ul className="flex flex-col gap-2.5">
            {banners.map((b) => {
              const status = BANNER_STATUS[b.status];
              return (
                <li key={b.id} className="flex items-center gap-3 rounded-[14px] border border-line p-2">
                  <span className="relative h-[60px] w-[96px] shrink-0 overflow-hidden rounded-[10px]"><Photo src={b.image} alt="" sizes="96px" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{b.title}</span>
                    <span className="block truncate text-[11px] text-gray">{status.detail}</span>
                    <StatusBadge tone={status.tone} className="mt-1 h-5">{status.label}</StatusBadge>
                  </span>
                  <Button variant="ghost" size="icon-sm" className="text-gray" aria-label={`Edit ${b.title}`} onClick={() => setBanner({ banner: b })}><Pencil /></Button>
                </li>
              );
            })}
          </ul>
          <label
            className="flex min-h-20 cursor-pointer items-center justify-center gap-2 rounded-[14px] border border-dashed border-dot px-4 text-center text-[12px] text-gray hover:border-teal has-focus-visible:shadow-focus"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); dropBanner(e.dataTransfer.files[0]); }}
          >
            <ImageUp className="size-[18px] text-teal" />
            Drop a 1200×720 image or click to upload
            <input type="file" accept="image/*" className="sr-only" onChange={(e) => { if (e.target.files?.length) dropBanner(e.target.files[0]); e.target.value = ""; }} />
          </label>
        </Card>
      </div>
      {adding === "state" && (
        <NameDialog title="Add state" label="State name" existing={states.map((s) => s.name)} onClose={() => setAdding(null)} onSave={(name) => { dispatch(marketplaceActions.addState({ id: uid("state"), name, detail: "Coming soon", live: false })); toast.success(`${name} added.`); }} />
      )}
      {adding === "area" && (
        <NameDialog title="Add area in Lagos" label="Area name" existing={areas} onClose={() => setAdding(null)} onSave={(name) => { dispatch(marketplaceActions.addArea(name)); toast.success(`${name} added.`); }} />
      )}
      {adding === "category" && (
        <NameDialog title="Add service category" label="Category name" existing={categories.map((c) => c.name)} onClose={() => setAdding(null)} onSave={(name) => { dispatch(marketplaceActions.addCategory({ id: uid("category"), name, icon: "grid", live: false, providers: 0 })); toast.success(`${name} added.`); }} />
      )}
      {banner && <BannerDialog banner={banner.banner} initialImage={banner.image} onClose={() => setBanner(null)} />}
    </AdminPage>
  );
}
