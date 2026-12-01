import { BookingsScreen } from "@/components/customer/screens/bookings";

export const metadata = { title: "Booking tracking" };

export default async function Page({ params }: PageProps<"/bookings/[bookingId]">) {
  const { bookingId } = await params;
  return <BookingsScreen bookingId={bookingId} />;
}
