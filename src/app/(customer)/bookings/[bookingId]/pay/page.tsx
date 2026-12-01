import { PaymentScreen } from "@/components/customer/screens/payment";

export const metadata = { title: "Payment" };

export default async function Page({ params }: PageProps<"/bookings/[bookingId]/pay">) {
  const { bookingId } = await params;
  return <PaymentScreen bookingId={bookingId} />;
}
