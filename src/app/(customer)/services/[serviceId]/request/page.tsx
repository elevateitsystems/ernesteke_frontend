import { RequestQuoteScreen } from "@/components/customer/screens/request-quote";

export const metadata = { title: "Request a quote" };

export default async function Page({ params }: PageProps<"/services/[serviceId]/request">) {
  const { serviceId } = await params;
  return <RequestQuoteScreen serviceId={serviceId} />;
}
