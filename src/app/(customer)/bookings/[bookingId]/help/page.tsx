import { GetHelpScreen } from "@/components/customer/screens/get-help";

export const metadata = { title: "Get help" };

export default async function Page({ params, searchParams }: PageProps<"/bookings/[bookingId]/help">) {
  const { bookingId } = await params;
  const { tab } = await searchParams;
  return <GetHelpScreen bookingId={bookingId} initial={tab === "cancel" ? "cancel" : "complaint"} />;
}
