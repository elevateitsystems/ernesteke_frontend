"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Check, Download, Eye, FileText, House, IdCard, Plus, Star, X } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { SearchField, UnderlineTabs } from "@/components/shared/controls";
import { ConfirmDialog } from "@/components/shared/dialogs";
import { FormField } from "@/components/shared/form";
import { Avatar, Card, Detail, IconTile, StatusBadge, type Tone } from "@/components/shared/ui";
import { UNLISTED_PROVIDERS } from "@/data/seed";
import { downloadCsv } from "@/lib/download";
import { uid } from "@/lib/format";
import { newProviderSchema } from "@/lib/schemas";
import type { Provider, ProviderStatus } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { marketplaceActions } from "@/store/slices/marketplace";
import { useAdminStats } from "../data";
import { AdminPage, DetailPanel, EmptyRow, rowButton, Table, useWide } from "../ui";

const STATUS: Record<ProviderStatus, { label: string; badge: string; tone: Tone }> = {
  pending: { label: "Pending", badge: "Pending review", tone: "warning" },
  verified: { label: "Verified", badge: "Verified", tone: "success" },
  suspended: { label: "Suspended", badge: "Suspended", tone: "danger" },
  rejected: { label: "Rejected", badge: "Rejected", tone: "neutral" },
};

type Tab = "all" | "pending" | "verified" | "suspended";
const today = () => new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short" });

function useDecide() {
  const dispatch = useAppDispatch();
  return (provider: Provider, status: ProviderStatus) => {
    const note = { verified: `Verified ${today()}`, suspended: `Suspended ${today()}`, rejected: `Rejected ${today()}`, pending: "Awaiting review" }[status];
    dispatch(marketplaceActions.updateProvider({ id: provider.id, changes: { status, note } }));
    const verb = { verified: "approved", suspended: "suspended", rejected: "rejected", pending: "moved back to review" }[status];
    toast.success(`${provider.name} ${verb}.`);
  };
}

/** The one or two actions that make sense for a provider's current status. */
function Actions({ provider }: { provider: Provider }) {
  const decide = useDecide();
  const suspend = (
    <ConfirmDialog title={`Suspend ${provider.name}?`} description="They'll stop appearing to customers until reactivated." confirmLabel="Suspend" destructive onConfirm={() => decide(provider, "suspended")}>
      <Button variant="danger" size="xs">Suspend</Button>
    </ConfirmDialog>
  );
  if (provider.status === "pending") {
    return (
      <span className="flex gap-2">
        <Button variant="flat" size="xs" onClick={() => decide(provider, "verified")}>Verify</Button>
        <ConfirmDialog title={`Reject ${provider.name}?`} description="They can submit their documents again." confirmLabel="Reject" destructive onConfirm={() => decide(provider, "rejected")}>
          <Button variant="outline" size="xs">Reject</Button>
        </ConfirmDialog>
      </span>
    );
  }
  if (provider.status === "verified") return suspend;
  if (provider.status === "suspended") return <Button variant="soft" size="xs" onClick={() => decide(provider, "verified")}>Reactivate</Button>;
  return <Button variant="soft" size="xs" onClick={() => decide(provider, "pending")}>Review again</Button>;
}

function Panel({ provider, onClose }: { provider: Provider; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const decide = useDecide();
  const wide = useWide();
  const [note, setNote] = useState(provider.adminNote ?? "");
  const [preview, setPreview] = useState<string | null>(null);
  const status = STATUS[provider.status];
  const saveNote = () => {
    if (note === (provider.adminNote ?? "")) return;
    dispatch(marketplaceActions.updateProvider({ id: provider.id, changes: { adminNote: note } }));
    toast.success("Note saved.");
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-bold">{provider.status === "pending" ? "Verification" : "Provider"}</h2>
        {wide && <Button variant="outline" size="icon-sm" className="border-line" aria-label="Close panel" onClick={onClose}><X /></Button>}
      </div>
      <div className="flex gap-3">
        <Avatar src={provider.avatar} alt="" size={56} />
        <div className="min-w-0">
          <p className="text-[16px] font-bold">{provider.name}</p>
          <p className="text-[12px] text-gray">{provider.business} · {provider.phone}</p>
          <StatusBadge tone={status.tone} className="mt-1.5">{status.badge}</StatusBadge>
        </div>
      </div>
      <dl className="flex flex-col gap-3 border-t border-line pt-3.5">
        <Detail label="State / city">Lagos · Lagos Island</Detail>
        <Detail label="Areas">{provider.areas.join(", ")}</Detail>
        <Detail label="Category">Cleaning</Detail>
        <Detail label="Submitted">{provider.submittedAt}</Detail>
      </dl>
      <h3 className="pt-1 text-[13px] font-semibold">Documents</h3>
      <ul className="flex flex-col gap-2.5">
        {provider.documents.map((d, i) => (
          <li key={d.name} className="flex items-center gap-2.5 rounded-[14px] border border-line px-3 py-2.5">
            <IconTile icon={i === 0 ? IdCard : House} className="size-9 rounded-[10px]" />
            <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold">{d.name}</span><span className="block truncate text-[12px] text-gray">{d.file}</span></span>
            <Button variant="ghost" size="icon-sm" className="text-gray" aria-label={`View ${d.name}`} onClick={() => setPreview(d.name)}><Eye /></Button>
          </li>
        ))}
      </ul>
      <label className="flex flex-col gap-2 text-[13px] font-semibold">
        Internal note
        <Textarea value={note} onChange={(e) => setNote(e.target.value)} onBlur={saveNote} maxLength={300} placeholder="Visible to admins only" className="min-h-[72px] text-[13px] font-normal" />
      </label>
      <div className="flex gap-2.5 pt-2">
        {provider.status === "pending" ? (
          <>
            <ConfirmDialog title={`Reject ${provider.name}?`} description="They can submit their documents again." confirmLabel="Reject" destructive onConfirm={() => decide(provider, "rejected")}>
              <Button variant="outline" size="lg" className="flex-1">Reject</Button>
            </ConfirmDialog>
            <Button variant="flat" size="lg" className="flex-[1.5]" onClick={() => decide(provider, "verified")}><Check />Approve provider</Button>
          </>
        ) : (
          <div className="flex w-full justify-end"><Actions provider={provider} /></div>
        )}
      </div>
      <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent>
          <DialogTitle>{preview}</DialogTitle>
          <DialogDescription>Demo only: documents aren&apos;t stored, so there is nothing to display.</DialogDescription>
          <div className="flex h-48 items-center justify-center rounded-[16px] border border-dashed border-dot bg-offwhite text-gray"><FileText className="size-10" /></div>
        </DialogContent>
      </Dialog>
    </>
  );
}

function AddProvider() {
  const dispatch = useAppDispatch();
  const areas = useAppSelector((s) => s.marketplace.areas);
  const [open, setOpen] = useState(false);
  const { control, handleSubmit, reset } = useForm<z.infer<typeof newProviderSchema>>({
    resolver: zodResolver(newProviderSchema),
    defaultValues: { name: "", business: "", phone: "", area: "" },
  });
  const submit = handleSubmit((v) => {
    const [first, last = ""] = v.name.split(/\s+/);
    dispatch(
      marketplaceActions.addProvider({
        id: uid("provider"), name: v.name, short: `${first} ${last[0] ?? ""}.`, business: v.business, avatar: "/images/av3.jpg",
        rating: 0, reviewCount: 0, jobsDone: 0, areas: [v.area], phone: `+234 ${v.phone.replace(/^(\+?234|0)\s*/, "")}`,
        since: "2026", status: "pending", note: "Added by admin", submittedAt: new Date().toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" }), documents: [],
      }),
    );
    toast.success(`${v.name} added and waiting for review.`);
    reset();
    setOpen(false);
  });
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="flat" size="lg"><Plus />Add provider</Button></DialogTrigger>
      <DialogContent>
        <DialogTitle>Add provider</DialogTitle>
        <DialogDescription>The new account starts as pending until it is verified.</DialogDescription>
        <form noValidate onSubmit={submit} className="flex flex-col gap-4">
          <FormField control={control} name="name" label="Full name">{(f) => <Input {...f} />}</FormField>
          <FormField control={control} name="business" label="Business name">{(f) => <Input {...f} />}</FormField>
          <FormField control={control} name="phone" label="Phone">{(f) => <Input {...f} type="tel" placeholder="803 000 0000" />}</FormField>
          <FormField control={control} name="area" label="Area">
            {(f) => (
              <Select value={f.value as string} onValueChange={f.onChange}>
                <SelectTrigger id={f.id} aria-invalid={f["aria-invalid"]}><SelectValue placeholder="Choose an area" /></SelectTrigger>
                <SelectContent position="popper">{areas.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
              </Select>
            )}
          </FormField>
          <Button type="submit" size="xl">Add provider</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

const ORDER: ProviderStatus[] = ["pending", "verified", "suspended", "rejected"];

export function ProvidersScreen({ initialTab, initialId }: { initialTab: string; initialId: string }) {
  const providers = useAppSelector((s) => s.marketplace.providers);
  const stats = useAdminStats();
  const [tab, setTab] = useState<Tab>(["pending", "verified", "suspended"].includes(initialTab) ? (initialTab as Tab) : "all");
  const [query, setQuery] = useState("");
  // undefined: default selection on wide screens; null: closed by the user.
  const [selected, setSelected] = useState<string | null | undefined>(initialId || undefined);
  const wide = useWide();

  const q = query.trim().toLowerCase();
  const rows = providers
    .filter((p) => (tab === "all" || p.status === tab) && `${p.name} ${p.business} ${p.areas.join(" ")}`.toLowerCase().includes(q))
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
  const fallback = wide && selected === undefined ? providers.find((p) => p.status === "pending") : undefined;
  const current = providers.find((p) => p.id === selected) ?? fallback;
  const unlisted = UNLISTED_PROVIDERS.verified + UNLISTED_PROVIDERS.pending + UNLISTED_PROVIDERS.suspended;

  const exportCsv = () => {
    downloadCsv("alihome-providers.csv", [["Name", "Business", "Areas", "Rating", "Reviews", "Status", "Phone"], ...rows.map((p) => [p.name, p.business, p.areas.join("; "), p.rating || "New", p.reviewCount, STATUS[p.status].label, p.phone])]);
    toast.success("Provider list downloaded.");
  };

  return (
    <AdminPage title="Providers" subtitle="Verify new providers, suspend or reactivate accounts." actions={<><Button variant="outline" size="lg" onClick={exportCsv}><Download />Export</Button><AddProvider /></>}>
      <div className="flex gap-4">
        <Card className="flex min-w-0 flex-1 flex-col gap-3.5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <UnderlineTabs
              label="Provider status"
              value={tab}
              onChange={setTab}
              className="border-0"
              options={[
                { value: "all", label: `All (${stats.providers.all})` },
                { value: "pending", label: `Pending (${stats.providers.pending})` },
                { value: "verified", label: `Verified (${stats.providers.verified})` },
                { value: "suspended", label: `Suspended (${stats.providers.suspended})` },
              ]}
            />
            <SearchField value={query} onChange={setQuery} placeholder="Search providers" className="h-[38px] w-full sm:w-60" />
          </div>
          <Table label="Providers" headings={["Provider", "Areas served", "Rating", "Status", "Action"]}>
            {rows.map((p) => (
              <tr key={p.id} {...rowButton(p.id === current?.id, () => setSelected(p.id))}>
                <td>
                  <span className="flex items-center gap-2.5 whitespace-nowrap">
                    <Avatar src={p.avatar} alt="" size={32} />
                    <span>
                      <button type="button" onClick={() => setSelected(p.id)} className="block text-left font-semibold hover:text-teal">{p.name}</button>
                      <span className="block text-[12px] text-gray">{p.business}</span>
                    </span>
                  </span>
                </td>
                <td><span className="block">{p.areas.join(", ")}</span><span className="block text-[12px] text-gray">{p.note}</span></td>
                <td className="whitespace-nowrap">
                  {p.rating ? <span className="flex items-center gap-1 font-semibold"><Star className="size-3.5 fill-amber text-amber" />{p.rating} ({p.reviewCount})</span> : <span className="text-gray">New</span>}
                </td>
                <td><StatusBadge tone={STATUS[p.status].tone}>{STATUS[p.status].label}</StatusBadge></td>
                <td><Actions provider={p} /></td>
              </tr>
            ))}
            {!rows.length && <EmptyRow columns={5}>No listed providers match.</EmptyRow>}
          </Table>
          {!q && <p className="text-[12px] text-gray">The tab totals include {unlisted} providers that aren&apos;t listed in this demo.</p>}
        </Card>
        {current && (
          <DetailPanel open={Boolean(selected)} onClose={() => setSelected(null)} label={`Details for ${current.name}`}>
            <Panel key={current.id} provider={current} onClose={() => setSelected(null)} />
          </DetailPanel>
        )}
      </div>
    </AdminPage>
  );
}
