"use client";

/** Customers and global search. The sidebar and top bar link to these, but the design has no screens for them. */
import { useState } from "react";
import Link from "next/link";
import { Download, SearchX } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { statusMeta } from "@/components/shared/booking-status";
import { SearchField } from "@/components/shared/controls";
import { Avatar, Card, EmptyState, StatusBadge } from "@/components/shared/ui";
import { customers } from "@/data/seed";
import { downloadCsv } from "@/lib/download";
import { naira } from "@/lib/format";
import { useAppSelector } from "@/store/hooks";
import { useAllBookings, useCustomerLookup, useProviderLookup } from "../data";
import { AdminPage, EmptyRow, Table } from "../ui";

function useCustomerRows() {
  const bookings = useAllBookings();
  const payments = useAppSelector((s) => s.finance.payments);
  const lookup = useCustomerLookup();
  return customers.map(({ id }) => {
    const customer = lookup(id);
    const mine = bookings.filter((b) => b.customerId === id);
    // Seed payments are recorded by name; demo payments use the signed-in name.
    const receipts = payments.filter((p) => p.customerName === customer.name);
    const paid = receipts.reduce((sum, p) => sum + p.amount, 0);
    // Some older bookings only survive as payment records, so count both.
    const count = new Set([...mine.map((b) => b.id), ...receipts.map((p) => p.bookingId)]).size;
    return { ...customer, bookings: mine, receipts, count, paid };
  });
}

export function CustomersScreen({ initialQuery }: { initialQuery: string }) {
  const rows = useCustomerRows();
  const provider = useProviderLookup();
  const [query, setQuery] = useState(initialQuery);
  const [openId, setOpen] = useState<string | null>(null);
  const shown = rows.filter((r) => r.name.toLowerCase().includes(query.trim().toLowerCase()));
  const open = rows.find((r) => r.id === openId);

  const exportCsv = () => {
    downloadCsv("alihome-customers.csv", [["Name", "Listed bookings", "Listed payments (NGN)"], ...shown.map((r) => [r.name, r.count, r.paid])]);
    toast.success("Customer list downloaded.");
  };

  return (
    <AdminPage title="Customers" subtitle="People who book services, with their recent activity." actions={<Button variant="outline" size="lg" onClick={exportCsv}><Download />Export</Button>}>
      <Card className="flex flex-col gap-3 p-5">
        <SearchField value={query} onChange={setQuery} placeholder="Search customers" className="h-9 w-full sm:w-64" />
        <Table label="Customers" headings={["Customer", "Bookings", "Payments", "Latest booking", ""]}>
          {shown.map((r) => (
            <tr key={r.id}>
              <td><span className="flex items-center gap-2.5 font-semibold"><Avatar src={r.avatar} alt="" size={32} />{r.name}</span></td>
              <td>{r.count}</td>
              <td className="font-semibold">{naira(r.paid)}</td>
              <td>
                {r.bookings[0] ? `${r.bookings[0].title} · ${r.bookings[0].date}` : r.receipts[0] ? `${r.receipts[0].bookingId} · ${r.receipts[0].date}` : <span className="text-gray">None yet</span>}
              </td>
              <td className="text-right"><Button variant="soft" size="xs" onClick={() => setOpen(r.id)} aria-label={`View ${r.name}`}>View</Button></td>
            </tr>
          ))}
          {!shown.length && <EmptyRow columns={5}>No customers match.</EmptyRow>}
        </Table>
      </Card>
      <Dialog open={Boolean(open)} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent>
          <DialogTitle>{open?.name}</DialogTitle>
          <DialogDescription>Bookings in the demo data.</DialogDescription>
          {open && !open.bookings.length && (
            <ul className="flex flex-col gap-2">
              {open.receipts.map((p) => <li key={p.reference} className="flex justify-between gap-3 rounded-[12px] bg-offwhite px-3 py-2.5 text-[13px]"><span><strong className="block">{p.bookingId}</strong><span className="text-[12px] text-gray">{p.date} · {provider(p.providerId)?.name}</span></span><strong>{naira(p.amount)}</strong></li>)}
              {!open.receipts.length && <li className="text-[13px] text-gray">No bookings yet.</li>}
            </ul>
          )}
          <ul className="flex flex-col gap-2">
            {open?.bookings.map((b) => {
              const status = statusMeta(b.status, "admin");
              return (
                <li key={b.id}>
                  <Link href={`/admin/bookings?id=${b.id}`} className="flex items-center justify-between gap-3 rounded-[12px] bg-offwhite px-3 py-2.5 text-[13px] hover:bg-teal-50">
                    <span><strong className="block">{b.title}</strong><span className="text-[12px] text-gray">{b.id} · {provider(b.providerId)?.name}</span></span>
                    <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                  </Link>
                </li>
              );
            })}
          </ul>
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}

export function AdminSearchScreen({ query }: { query: string }) {
  const bookings = useAllBookings();
  const providers = useAppSelector((s) => s.marketplace.providers);
  const customerRows = useCustomerRows();
  const customer = useCustomerLookup();
  const provider = useProviderLookup();
  const q = query.trim().toLowerCase();
  const found = {
    bookings: q ? bookings.filter((b) => `${b.id} ${b.quoteId ?? ""} ${b.title} ${b.area} ${customer(b.customerId).name} ${provider(b.providerId)?.name}`.toLowerCase().includes(q)) : [],
    providers: q ? providers.filter((p) => `${p.name} ${p.business}`.toLowerCase().includes(q)) : [],
    customers: q ? customerRows.filter((c) => c.name.toLowerCase().includes(q)) : [],
  };
  const sections = [
    { title: "Bookings", items: found.bookings.map((b) => ({ id: b.id, href: `/admin/bookings?id=${b.id}`, title: `${b.id} · ${b.title}`, detail: `${customer(b.customerId).name} with ${provider(b.providerId)?.name}` })) },
    { title: "Providers", items: found.providers.map((p) => ({ id: p.id, href: `/admin/providers?id=${p.id}`, title: p.name, detail: p.business })) },
    { title: "Customers", items: found.customers.map((c) => ({ id: c.id, href: `/admin/customers?q=${encodeURIComponent(c.name)}`, title: c.name, detail: `${c.count} ${c.count === 1 ? "booking" : "bookings"}` })) },
  ].filter((s) => s.items.length);

  return (
    <AdminPage title="Search" subtitle={q ? `Results for “${query}”` : "Type a booking number or a name in the search bar."}>
      {!sections.length && <Card><EmptyState icon={SearchX} title={q ? "No results" : "Nothing to search yet"} body="Try a booking number such as AH-BK-1042, or a name." /></Card>}
      {sections.map((s) => (
        <Card key={s.title} className="max-w-[880px] p-5">
          <h2 className="text-[15px] font-bold">{s.title} ({s.items.length})</h2>
          <ul className="divide-y divide-line">
            {s.items.map((i) => (
              <li key={i.id}>
                <Link href={i.href} className="block py-3 hover:text-teal">
                  <span className="block text-[13px] font-semibold">{i.title}</span>
                  <span className="block text-[12px] text-gray">{i.detail}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      ))}
    </AdminPage>
  );
}
