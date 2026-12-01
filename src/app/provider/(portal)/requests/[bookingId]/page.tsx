import { RequestDetailScreen } from "@/components/provider/screens/requests";

export const metadata = { title: "Job request" };

export default async function Page({ params }: PageProps<"/provider/requests/[bookingId]">) {
  const { bookingId } = await params;
  return <RequestDetailScreen bookingId={bookingId} />;
}
