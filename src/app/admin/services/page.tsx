import { CatalogScreen } from "@/components/admin/screens/catalog";

export const metadata = { title: "Services & categories" };

export default function Page() {
  return <CatalogScreen focus="services" />;
}
