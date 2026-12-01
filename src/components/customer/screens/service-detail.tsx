"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BadgeCheck, Check, Images, MapPin, MessageCircle, Phone, Send, Share, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { CallButton } from "@/components/shared/dialogs";
import { BackButton, BottomBar } from "@/components/shared/mobile";
import { Missing } from "@/components/shared/not-found";
import { Avatar, Card, Note, Photo, Rating, Stars, StatusBadge } from "@/components/shared/ui";
import { img } from "@/data/seed";
import { firstName } from "@/lib/format";
import type { Review } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";
import { useStateName } from "../nav";
import { FavouriteButton, useProvider } from "../service-cards";

function ReviewList({ reviews, total }: { reviews: Review[]; total: number }) {
  const [all, setAll] = useState(false);
  const shown = all ? reviews : reviews.slice(0, 2);
  return (
    <>
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-bold lg:text-[18px]">Reviews <span className="hidden font-normal text-gray lg:inline">({total})</span></h2>
        {reviews.length > 2 && (
          <Button variant="link" size="inline" onClick={() => setAll(!all)}>{all ? "Show less" : "See all"}</Button>
        )}
      </div>
      {reviews.length === 0 && <p className="py-3 text-[13px] text-gray">No written reviews yet.</p>}
      <ul className="divide-y divide-line">
        {shown.map((r) => (
          <li key={r.id} className="flex gap-3 py-3.5">
            <Avatar src={r.authorAvatar} alt="" size={36} />
            <div className="min-w-0 flex-1">
              <div className="flex justify-between gap-3">
                <span className="text-[13px] font-semibold">{r.author}</span>
                <span className="shrink-0 text-[11px] text-subtle">{r.when}</span>
              </div>
              <Stars value={r.rating} />
              <p className="mt-1 text-[13px] leading-5 break-words text-ink">{r.text}</p>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export function ServiceDetailScreen({ serviceId }: { serviceId: string }) {
  const router = useRouter();
  const stateName = useStateName();
  const service = useAppSelector((s) => s.marketplace.services.find((x) => x.id === serviceId));
  const provider = useProvider(service?.providerId ?? "");
  const allReviews = useAppSelector((s) => s.marketplace.reviews);
  const [gallery, setGallery] = useState(false);

  if (!service || !provider) return <Missing what="Service" href="/services" action="Browse services" />;

  const reviews = allReviews.filter((r) => r.providerId === provider.id && !r.hidden);
  const photos = [...new Set([service.image, img.living, img.bathroom, img.kitchen])];
  const requestHref = `/services/${service.id}/request`;
  const chatHref = `/messages/${provider.id}`;

  async function share() {
    const data = { title: service!.title, url: window.location.href };
    try {
      if (navigator.share) await navigator.share(data);
      else {
        await navigator.clipboard.writeText(data.url);
        toast.success("Link copied.");
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") toast.error("Couldn't share this page.");
    }
  }

  const tags = (
    <div className="flex gap-2">
      <StatusBadge tone="success" dot={false}>{service.category}</StatusBadge>
      <StatusBadge dot={false}>{stateName}</StatusBadge>
    </div>
  );
  const since = `ID verified · Since ${provider.since}`;

  return (
    <>
      {/* Phones and tablets */}
      <div className="flex flex-1 flex-col lg:hidden">
        <div className="relative h-[280px] sm:h-[340px]">
          <Photo src={service.image} alt={service.title} sizes="100vw" eager />
          <BackButton fallback="/services" className="absolute top-4 left-6 border-0 shadow-card" />
          <div className="absolute top-4 right-6 flex gap-2">
            <FavouriteButton serviceId={service.id} className="size-10" />
            <Button variant="outline" size="icon" className="border-0 shadow-card" aria-label="Share" onClick={share}><Share /></Button>
          </div>
        </div>
        <div className="relative -mt-7 flex flex-col gap-5 rounded-t-[28px] bg-offwhite px-6 pt-5 pb-6">
          <div className="flex flex-col gap-2">
            {tags}
            <h1 className="text-[22px] leading-[30px] font-bold tracking-[-0.22px]">{service.title}</h1>
            <p className="flex items-center gap-1.5 text-[13px] text-gray"><Rating value={service.rating} />{service.reviewCount} reviews · {provider.jobsDone} jobs done</p>
          </div>
          <Card className="flex items-center gap-3 p-3.5">
            <Avatar src={provider.avatar} alt="" size={48} verified />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[14px] font-semibold">{provider.name}</p>
              <p className="text-[12px] text-gray">{since}</p>
            </div>
            <Button asChild variant="outline" size="icon" className="border-line text-teal">
              <Link href={chatHref} aria-label={`Chat with ${provider.name}`}><MessageCircle /></Link>
            </Button>
            <CallButton name={provider.name} phone={provider.phone}>
              <Button variant="outline" size="icon" className="border-line text-teal" aria-label={`Call ${provider.name}`}><Phone /></Button>
            </CallButton>
          </Card>
          <section>
            <h2 className="mb-2.5 text-[13px] font-semibold">Areas served</h2>
            <ul className="flex flex-wrap gap-2">
              {service.areas.map((a) => <li key={a} className="rounded-full border border-line bg-white px-4 py-2 text-[12px] font-semibold">{a}</li>)}
            </ul>
          </section>
          <section>
            <h2 className="mb-1.5 text-[13px] font-semibold">About this service</h2>
            <p className="text-[13px] leading-5 text-gray">{service.description}</p>
          </section>
          <section>
            <h2 className="mb-2 text-[13px] font-semibold">What&apos;s included</h2>
            <ul className="flex flex-col gap-2">
              {service.includes.map((i) => <li key={i} className="flex items-center gap-2 text-[13px]"><Check className="size-4 text-teal" />{i}</li>)}
            </ul>
          </section>
          <section><ReviewList reviews={reviews} total={service.reviewCount} /></section>
        </div>
        <BottomBar>
          <div className="flex gap-3">
            <Button asChild variant="outline" size="icon" className="size-[52px] shadow-card">
              <Link href={chatHref} aria-label="Chat"><MessageCircle /></Link>
            </Button>
            <Button asChild size="xl" className="flex-1"><Link href={requestHref}><Send />Request a quote</Link></Button>
          </div>
          <p className="pt-2.5 text-center text-[11px] text-gray">No fixed prices. You approve the quote before work starts.</p>
        </BottomBar>
      </div>

      {/* Desktop */}
      <div className="mx-auto hidden w-full max-w-[1248px] px-6 pt-7 pb-16 lg:block">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: service.category, href: "/services" }, { label: service.title }]} />
        <div className="mt-4 grid h-[340px] grid-cols-[minmax(0,2fr)_minmax(0,1fr)] grid-rows-2 gap-3">
          <div className="relative row-span-2 overflow-hidden rounded-[24px]"><Photo src={photos[0]} alt={service.title} sizes="800px" eager /></div>
          {photos.slice(1, 3).map((src, i) => (
            <div key={src} className="relative overflow-hidden rounded-[20px]">
              <Photo src={src} alt="" sizes="400px" />
              {i === 1 && (
                <Button variant="outline" size="sm" className="absolute right-3 bottom-3 border-0 shadow-card" onClick={() => setGallery(true)}><Images />All {photos.length} photos</Button>
              )}
            </div>
          ))}
        </div>
        <div className="mt-5 grid grid-cols-[minmax(0,1fr)_360px] items-start gap-8">
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              {tags}
              <h1 className="text-[32px] leading-10 font-extrabold tracking-[-0.64px]">{service.title}</h1>
              <p className="flex flex-wrap items-center gap-1.5 text-[13px] text-gray">
                <Rating value={service.rating} />{service.reviewCount} reviews · {provider.jobsDone} jobs done ·
                <MapPin className="size-3.5" />{service.areas.join(", ")}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-5">
              <Card className="p-6">
                <h2 className="mb-3 text-[13px] font-bold">About this service</h2>
                <p className="text-[14px] leading-[22px] text-gray">{service.description}</p>
              </Card>
              <Card className="p-6">
                <h2 className="mb-3 text-[13px] font-bold">What&apos;s included</h2>
                <ul className="flex flex-col gap-2.5">
                  {service.includes.map((i) => <li key={i} className="flex items-center gap-2 text-[13px]"><Check className="size-4 text-teal" />{i}</li>)}
                </ul>
              </Card>
            </div>
            <Card className="px-6 py-5"><ReviewList reviews={reviews} total={service.reviewCount} /></Card>
          </div>
          <Card className="sticky top-[100px] flex flex-col gap-4 p-5">
            <div className="flex gap-3.5">
              <Avatar src={provider.avatar} alt="" size={56} verified />
              <div>
                <p className="text-[16px] font-bold">{provider.name}</p>
                <p className="text-[12px] text-gray">{since}</p>
                <p className="flex items-center gap-1.5 text-[12px] text-gray"><Rating value={provider.rating} />· Replies in about 1 hr</p>
              </div>
            </div>
            <Note icon={ShieldCheck}>No fixed prices. Describe your job and {firstName(provider.name)} sends an official quotation you can accept or decline.</Note>
            <Button asChild size="xl"><Link href={requestHref}><Send />Request a quote</Link></Button>
            <div className="flex gap-3">
              <Button variant="outline" size="lg" className="flex-1" onClick={() => router.push(chatHref)}><MessageCircle />Chat</Button>
              <CallButton name={provider.name} phone={provider.phone}>
                <Button variant="outline" size="lg" className="flex-1"><Phone />Call</Button>
              </CallButton>
            </div>
            <p className="text-center text-[11px] text-gray">You pay through Paystack only after the job is done.</p>
          </Card>
        </div>
      </div>

      <Dialog open={gallery} onOpenChange={setGallery}>
        <DialogContent className="sm:max-w-3xl">
          <DialogTitle className="flex items-center gap-2"><BadgeCheck className="size-5 text-teal" />Photos of {service.title}</DialogTitle>
          <DialogDescription className="sr-only">Photo gallery</DialogDescription>
          <div className="grid grid-cols-2 gap-3">
            {photos.map((src, i) => (
              <div key={src} className="relative aspect-[4/3] overflow-hidden rounded-[16px]"><Photo src={src} alt={`Photo ${i + 1}`} sizes="360px" /></div>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
