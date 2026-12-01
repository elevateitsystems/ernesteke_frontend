import { ProfileScreen } from "@/components/customer/screens/profile";

export const metadata = { title: "Account" };

export default async function Page({ params }: PageProps<"/profile/[section]">) {
  const { section } = await params;
  return <ProfileScreen section={section} />;
}
