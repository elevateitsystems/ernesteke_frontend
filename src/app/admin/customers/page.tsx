import { CustomersScreen } from "@/components/admin/screens/directory";

export const metadata = { title: "Customers" };

export default async function Page({ searchParams }: PageProps<"/admin/customers">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  return <CustomersScreen key={query} initialQuery={query} />;
}
