import { JobsScreen } from "@/components/provider/screens/jobs";

export const metadata = { title: "My jobs" };

export default async function Page({ searchParams }: PageProps<"/provider/jobs">) {
  const { q } = await searchParams;
  const query = typeof q === "string" ? q : "";
  return <JobsScreen key={query} query={query} />;
}
