import type { Metadata } from "next";
import { ServicesScreen } from "@/components/customer/screens/services";

export const metadata: Metadata = { title: "Cleaning services in Lagos" };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Page({ searchParams }: PageProps<"/services">) {
  const params = await searchParams;
  return (
    <ServicesScreen
      query={first(params.q)}
      kind={first(params.type)}
      category={first(params.category)}
      openFilters={first(params.filters) === "1"}
    />
  );
}
