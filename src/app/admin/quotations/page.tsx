import { AdminBookingsScreen } from "@/components/admin/screens/bookings";

export const metadata = { title: "Quotations" };

const first = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function Page({ searchParams }: PageProps<"/admin/quotations">) {
  const params = await searchParams;
  const q = first(params.q);
  const id = first(params.id);
  return <AdminBookingsScreen key={`${q}:${id}`} mode="quotations" query={q} initialId={id} />;
}
