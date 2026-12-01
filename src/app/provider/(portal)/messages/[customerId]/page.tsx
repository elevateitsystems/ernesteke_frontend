import { ProviderMessagesScreen } from "@/components/provider/screens/messages";

export const metadata = { title: "Chat" };

export default async function Page({ params }: PageProps<"/provider/messages/[customerId]">) {
  const { customerId } = await params;
  return <ProviderMessagesScreen customerId={customerId} />;
}
