import { ServiceEditorScreen } from "@/components/provider/screens/services";

export const metadata = { title: "Edit service" };

export default async function Page({ params }: PageProps<"/provider/services/[serviceId]">) {
  const { serviceId } = await params;
  return <ServiceEditorScreen serviceId={serviceId} />;
}
