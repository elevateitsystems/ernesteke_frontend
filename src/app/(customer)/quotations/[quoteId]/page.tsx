import { QuotationScreen } from "@/components/customer/screens/quotation";

export const metadata = { title: "Quotation" };

export default async function Page({ params }: PageProps<"/quotations/[quoteId]">) {
  const { quoteId } = await params;
  return <QuotationScreen quoteId={quoteId} />;
}
