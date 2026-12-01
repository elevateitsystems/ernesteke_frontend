import Link from "next/link";
import { HowItWorks } from "@/components/customer/home-sections";
import { PageHeader } from "@/components/shared/mobile";
import { Button } from "@/components/ui/button";

export const metadata = { title: "How it works" };

export default function Page() {
  return (
    <div className="flex flex-col gap-6 pb-8 lg:mx-auto lg:w-full lg:max-w-[1248px] lg:px-6 lg:py-14">
      <PageHeader title="How it works" back="/" className="lg:hidden" />
      <h1 className="sr-only">How Alihome works</h1>
      <HowItWorks />
      <div className="flex flex-col gap-3 px-6 sm:flex-row sm:justify-center">
        <Button asChild size="xl"><Link href="/services">Browse services</Link></Button>
        <Button asChild size="xl" variant="outline"><Link href="/provider/register">Become a provider</Link></Button>
      </div>
    </div>
  );
}
