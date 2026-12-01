import { ReviewScreen } from "@/components/customer/screens/review";

export const metadata = { title: "Rate your service" };

export default async function Page({ params }: PageProps<"/bookings/[bookingId]/review">) {
  const { bookingId } = await params;
  return <ReviewScreen bookingId={bookingId} />;
}
