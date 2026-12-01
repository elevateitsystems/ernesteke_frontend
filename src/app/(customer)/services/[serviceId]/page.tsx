import { ServiceDetailScreen } from "@/components/customer/screens/service-detail";

export const metadata = { title: "Service details" };

export default async function Page({ params }: PageProps<"/services/[serviceId]">) {
  const { serviceId } = await params;
  return <ServiceDetailScreen serviceId={serviceId} />;
}
