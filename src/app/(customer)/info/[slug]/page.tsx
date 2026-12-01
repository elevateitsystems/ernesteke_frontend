import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/shared/mobile";
import { Button } from "@/components/ui/button";
import { infoPages } from "@/data/info-pages";

export const generateStaticParams = () => Object.keys(infoPages).map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/info/[slug]">) {
  const { slug } = await params;
  return { title: infoPages[slug]?.title };
}

export default async function Page({ params }: PageProps<"/info/[slug]">) {
  const { slug } = await params;
  if (!Object.hasOwn(infoPages, slug)) notFound();
  const page = infoPages[slug];
  return (
    <article className="flex flex-col pb-8 lg:mx-auto lg:w-full lg:max-w-[720px] lg:px-6 lg:py-14">
      <PageHeader title={page.title} back="/" className="lg:hidden" />
      <div className="mx-6 flex flex-col gap-4 rounded-[24px] bg-white p-6 shadow-card lg:mx-0 lg:p-10">
        <h1 className="hidden text-[32px] leading-10 font-extrabold tracking-[-0.64px] lg:block">{page.title}</h1>
        {page.body.map((p) => <p key={p} className="text-[14px] leading-[22px] text-ink">{p}</p>)}
        {page.links && (
          <div className="flex flex-wrap gap-3 pt-2">
            {page.links.map(([label, href]) => <Button key={href} asChild variant="soft"><Link href={href}>{label}</Link></Button>)}
          </div>
        )}
      </div>
    </article>
  );
}
