import { MessagesScreen } from "@/components/customer/screens/messages";

export const metadata = { title: "Chat" };

export default async function Page({ params }: PageProps<"/messages/[providerId]">) {
  const { providerId } = await params;
  return <MessagesScreen providerId={providerId} />;
}
