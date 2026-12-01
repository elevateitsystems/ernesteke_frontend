import type { Metadata } from "next";
import { HomeScreen } from "@/components/customer/screens/home";

export const metadata: Metadata = { title: { absolute: "Alihome · A cleaner home, without the guesswork" } };

export default function Page() {
  return <HomeScreen />;
}
