import { ProvidersScreen } from "@/components/admin/screens/providers";

export const metadata = { title: "Providers" };

const first = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function Page({ searchParams }: PageProps<"/admin/providers">) {
  const params = await searchParams;
  const status = first(params.status);
  const id = first(params.id);
  return <ProvidersScreen key={`${status}:${id}`} initialTab={status} initialId={id} />;
}
