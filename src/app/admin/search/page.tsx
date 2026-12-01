import { AdminSearchScreen } from "@/components/admin/screens/directory";

export const metadata = { title: "Search" };

export default async function Page({ searchParams }: PageProps<"/admin/search">) {
  const { q } = await searchParams;
  return <AdminSearchScreen query={typeof q === "string" ? q : ""} />;
}
