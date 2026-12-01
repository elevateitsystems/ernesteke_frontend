"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowRight, FileCheck, MapPin, MessageCircle, Send, ShieldCheck, Sparkles, Wallet } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { CATEGORY_ICONS } from "@/components/shared/category-icon";
import { Avatar, Card, Photo, Rating, SectionHeader, VerifiedBadge } from "@/components/shared/ui";
import { offers, popular, topProviders } from "@/data/seed";
import { useAppSelector } from "@/store/hooks";

export function OfferTag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex w-fit items-center gap-1 rounded-full bg-amber px-2 py-1 text-[10px] leading-3 font-semibold text-navy", className)}>
      <Sparkles className="size-3" />
      {children}
    </span>
  );
}

function Dots({ count, active, onSelect }: { count: number; active: number; onSelect: (i: number) => void }) {
  if (count < 2) return null;
  return (
    <div className="flex justify-center gap-1.5">
      {Array.from({ length: count }, (_, i) => (
        <button key={i} type="button" aria-label={`Show slide ${i + 1}`} aria-current={i === active} onClick={() => onSelect(i)} className={cn("h-1.5 rounded-full transition-all", i === active ? "w-[22px] bg-teal" : "w-1.5 bg-dot")} />
      ))}
    </div>
  );
}

/** Swipeable promo banners on phones. */
export function BannerCarousel() {
  const banners = useAppSelector((s) => s.marketplace.banners).filter((b) => b.status !== "hidden");
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  if (!banners.length) return null;

  const step = () => (track.current?.children[0] as HTMLElement | undefined)?.offsetWidth ?? 318;

  return (
    <div className="flex flex-col gap-3.5">
      <ul
        ref={track}
        className="no-scrollbar flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6"
        onScroll={(e) => {
          const el = e.currentTarget;
          const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
          setActive(atEnd ? banners.length - 1 : Math.round(el.scrollLeft / (step() + 12)));
        }}
      >
        {banners.map((b) => (
          <li key={b.id} className="relative h-[196px] w-[318px] max-w-[calc(100%-24px)] shrink-0 snap-start overflow-hidden rounded-[24px] bg-teal-700">
            <div className="absolute inset-y-0 right-0 w-[63%]">
              <Photo src={b.image} alt="" sizes="220px" eager />
              <div className="absolute inset-0 bg-gradient-to-r from-teal-700 via-teal-700/35 via-45% to-transparent to-80%" />
            </div>
            <div className="absolute inset-0 bg-gradient-to-br from-navy/30 to-transparent" />
            <div className="relative flex h-full w-[200px] flex-col items-start p-5">
              <OfferTag>{b.badge}</OfferTag>
              <h3 className="mt-1.5 text-[20px] leading-[26px] font-bold tracking-[-0.2px] text-white">{b.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-[12px] leading-4 text-white/80">{b.subtitle}</p>
              <Button asChild variant="outline" className="mt-auto h-[34px] gap-1.5 border-0 pr-2.5 pl-3.5">
                <Link href={b.href}>{b.cta}<ArrowRight /></Link>
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Dots count={banners.length} active={active} onSelect={(i) => track.current?.scrollTo({ left: i * (step() + 12), behavior: "smooth" })} />
    </div>
  );
}

/** Large desktop hero. The first slide is the headline; the rest come from the promo banners. */
export function Hero() {
  const banners = useAppSelector((s) => s.marketplace.banners).filter((b) => b.status !== "hidden");
  const providers = useAppSelector((s) => s.marketplace.providers);
  const slides = [
    { id: "main", badge: "New customers · 15% off first clean", title: "A cleaner home,\nwithout the guesswork", subtitle: "Request a trusted cleaner in Lagos, approve an official quotation and pay only after the job is done.", cta: "Request a quote", href: "/services", image: "/images/banner_couple.jpg" },
    ...banners.slice(1),
  ];
  const [index, setIndex] = useState(0);
  const slide = slides[Math.min(index, slides.length - 1)];

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 8000);
    return () => clearTimeout(timer);
  }, [index, slides.length]);

  return (
    <div className="flex flex-col gap-4">
      <section className="relative h-[440px] overflow-hidden rounded-[28px] bg-teal-700" aria-roledescription="carousel">
        <div className="absolute inset-y-0 right-0 w-[60%]">
          <Photo src={slide.image} alt="" sizes="720px" eager />
          <div className="absolute inset-0 bg-gradient-to-r from-navy/70 via-navy/10 via-35% to-transparent" />
        </div>
        <div className="absolute inset-y-0 left-0 w-[40%] bg-gradient-to-br from-teal-700 to-navy" />
        <div className="absolute -top-20 -left-16 size-[420px] rounded-full bg-teal/20" />
        <div className="relative flex h-full max-w-[680px] flex-col items-start p-14">
          <OfferTag className="text-[11px]">{slide.badge}</OfferTag>
          <h1 className="mt-4 text-[44px] leading-[52px] font-extrabold tracking-[-1.3px] whitespace-pre-line text-white">{slide.title}</h1>
          <p className="mt-4 max-w-[480px] text-[16px] leading-[26px] text-white/80">{slide.subtitle}</p>
          <div className="mt-auto flex flex-wrap items-center gap-3">
            <Button asChild variant="outline" size="xl" className="border-0 px-6">
              <Link href={slide.href}>{slide.cta}<ArrowRight /></Link>
            </Button>
            {slide.href !== "/how-it-works" && (
              <Button asChild size="xl" variant="outline" className="border-white/40 bg-transparent px-6 text-white hover:bg-white/10">
                <Link href="/how-it-works">How it works</Link>
              </Button>
            )}
            <span className="ml-3 flex items-center gap-3">
              <span className="flex -space-x-2.5">
                {providers.filter((p) => ["adaeze", "tunde", "funmi", "chinedu"].includes(p.id)).map((p) => (
                  <Avatar key={p.id} src={p.avatar} alt="" size={34} className="rounded-full ring-2 ring-white" />
                ))}
              </span>
              <span className="w-[130px] text-[12px] leading-4 text-white/80">200+ verified providers in Lagos</span>
            </span>
          </div>
        </div>
      </section>
      <Dots count={slides.length} active={Math.min(index, slides.length - 1)} onSelect={setIndex} />
    </div>
  );
}

export function CategorySection() {
  const categories = useAppSelector((s) => s.marketplace.categories);
  return (
    <section className="flex flex-col gap-4 px-6 lg:px-0">
      <SectionHeader title="Service categories" href="/services" />
      <ul className="grid grid-cols-4 gap-x-2 gap-y-5 lg:grid-cols-8 lg:gap-4">
        {categories.map((c) => {
          const Icon = CATEGORY_ICONS[c.icon];
          const content = (
            <>
              <span className={cn("flex size-16 items-center justify-center rounded-[20px] lg:size-12 lg:rounded-[16px]", c.live ? "bg-brand-gradient text-white shadow-cta" : "border border-line bg-white text-gray")}>
                <Icon className="size-[26px] lg:size-[22px]" />
              </span>
              <span className="flex flex-col items-center gap-1">
                <span className="text-center text-[12px] leading-4 font-medium lg:font-semibold">{c.name}</span>
                <span className={cn("rounded-full px-2 py-1 text-[10px] leading-3 font-semibold whitespace-nowrap", c.live ? "bg-teal-50 text-teal" : "bg-surface text-gray")}>{c.live ? "Live now" : "Coming soon"}</span>
              </span>
            </>
          );
          const classes = "flex w-full flex-col items-center gap-2 rounded-[20px] outline-none focus-visible:ring-4 focus-visible:ring-teal/30 lg:bg-white lg:py-4 lg:shadow-card lg:transition lg:hover:-translate-y-0.5";
          return (
            <li key={c.id}>
              {c.live ? (
                <Link href={c.id === "cleaning" ? "/services" : `/services?category=${c.id}`} className={classes}>{content}</Link>
              ) : (
                <button type="button" className={classes} onClick={() => toast.info(`${c.name === "More" ? "More categories are" : `${c.name} is`} coming soon.`)}>{content}</button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

const rail = "no-scrollbar flex gap-4 overflow-x-auto px-6 pt-1 pb-6 lg:grid lg:overflow-visible lg:px-0 lg:pb-0";

export function OfferSection() {
  return (
    <section className="flex flex-col gap-3 lg:gap-4">
      <SectionHeader title="Special offers" href="/services" className="px-6 lg:px-0" />
      <ul className={cn(rail, "lg:grid-cols-3 lg:gap-6")}>
        {offers.map((o) => (
          <li key={o.id} className="w-[248px] shrink-0 lg:w-auto">
            <Card className="flex h-full flex-col overflow-hidden">
              <div className="relative h-[132px] lg:h-[200px]">
                <Photo src={o.image} alt="" sizes="(min-width: 1024px) 384px, 248px" />
                <OfferTag className="absolute top-3 left-3">Offer</OfferTag>
              </div>
              <div className="flex flex-col gap-3.5 px-4 pt-3.5 pb-4">
                <div>
                  <h3 className="text-[15px] leading-5 font-semibold">{o.title}</h3>
                  <p className="pt-1 text-[12px] leading-4 text-gray">{o.subtitle}</p>
                </div>
                <Button asChild variant="flat" size="sm" className="w-full font-medium lg:h-10">
                  <Link href={`/services/${o.serviceId}/request`}>Request a quote</Link>
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PopularSection() {
  return (
    <section className="flex flex-col gap-4 px-6 lg:px-0">
      <SectionHeader title="Popular services" suffix="in Lagos" href="/services" />
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:gap-6">
        {popular.map((p) => (
          <li key={p.title}>
            <Card className="relative flex h-full flex-col overflow-hidden">
              <div className="relative h-[112px] lg:h-[180px]">
                <Photo src={p.image} alt="" sizes="(min-width: 1024px) 282px, 50vw" />
                <VerifiedBadge className="absolute top-2.5 left-2.5" />
              </div>
              <div className="flex flex-1 flex-col gap-2.5 p-3 lg:px-4">
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-[15px] leading-5 font-semibold">
                    <Link href={`/services/${p.serviceId}`} className="after:absolute after:inset-0">{p.title}</Link>
                  </h3>
                  <Rating value={p.rating} count={p.reviews} suffix="reviews" />
                  <p className="flex items-center gap-1 text-[12px] leading-4 text-gray"><MapPin className="size-3.5 shrink-0" />{p.areas}</p>
                </div>
                <Button asChild variant="soft" size="sm" className="relative mt-auto w-full">
                  <Link href={`/services/${p.serviceId}/request`}>Request quote</Link>
                </Button>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TopProviderSection() {
  const providers = useAppSelector((s) => s.marketplace.providers);
  const services = useAppSelector((s) => s.marketplace.services);
  return (
    <section className="flex flex-col gap-3 lg:gap-4">
      <SectionHeader title="Top-rated providers" href="/services" className="px-6 lg:px-0" />
      <ul className={cn(rail, "gap-3 lg:grid-cols-5 lg:gap-5")}>
        {topProviders.map((t) => {
          const p = providers.find((x) => x.id === t.providerId);
          if (!p || p.status !== "verified") return null;
          const service = services.find((s) => s.providerId === p.id);
          return (
            <li key={p.id} className="w-[112px] shrink-0 lg:w-auto">
              <Link href={service ? `/services/${service.id}` : "/services"} className="flex h-full flex-col items-center gap-2.5 rounded-[20px] bg-white px-2 py-4 shadow-card outline-none focus-visible:ring-4 focus-visible:ring-teal/30 lg:py-6">
                <Avatar src={p.avatar} alt="" size={58} verified />
                <span className="flex flex-col items-center gap-1">
                  <span className="text-[13px] leading-[18px] font-semibold">{p.short}</span>
                  <span className="flex items-center gap-1 text-[12px] text-gray"><Rating value={t.rating} className="text-[12px]" />· {t.area}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export const STEPS = [
  { icon: Send, title: "Request", detail: "Describe the job, add photos and pick a date." },
  { icon: MessageCircle, title: "Chat", detail: "Talk to verified providers in the app or call them." },
  { icon: FileCheck, title: "Get a quotation", detail: "Get an official quotation and approve it. No fixed prices." },
  { icon: Wallet, title: "Pay after the job", detail: "Confirm the job is done, then pay securely via Paystack." },
];

export function HowItWorks() {
  const note = "Providers never show fixed prices. You approve an official quotation and pay only after the job is done.";
  return (
    <section className="flex flex-col gap-4 px-6 lg:px-0">
      <h2 className="text-[18px] leading-6 font-semibold lg:hidden">How Alihome works</h2>
      <div className="flex flex-col gap-5 rounded-[24px] bg-white px-4 py-5 shadow-card lg:gap-8 lg:p-12">
        <div className="hidden items-end justify-between gap-6 lg:flex">
          <div>
            <p className="text-[12px] font-semibold tracking-[1.2px] text-teal uppercase">How Alihome works</p>
            <h2 className="mt-2 text-[28px] leading-9 font-extrabold tracking-[-0.56px]">Four steps. No surprises.</h2>
          </div>
          <div className="flex max-w-[400px] items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-amber-50 text-amber-700"><ShieldCheck className="size-5" /></span>
            <p className="text-[12px] leading-4 text-gray">{note}</p>
          </div>
        </div>
        <ol className="grid grid-cols-4 gap-2 lg:gap-8">
          {STEPS.map(({ icon: Icon, title, detail }, i) => (
            <li key={title} className="flex flex-col items-center gap-2.5 text-center lg:items-start lg:text-left">
              <span className="relative flex size-[52px] items-center justify-center rounded-full bg-teal-50 text-teal">
                <Icon className="size-[22px]" />
                <span className="absolute -top-0.5 left-9 flex size-[18px] items-center justify-center rounded-full bg-navy text-[10px] font-semibold text-white ring-2 ring-white">{i + 1}</span>
              </span>
              <h3 className="text-[12px] leading-4 font-medium lg:text-[16px] lg:font-bold">{title}</h3>
              <p className="hidden text-[13px] leading-5 text-gray lg:block">{detail}</p>
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-3 border-t border-line pt-5 lg:hidden">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-[12px] bg-amber-50 text-amber-700"><ShieldCheck className="size-5" /></span>
          <p className="text-[12px] leading-4 text-gray">{note}</p>
        </div>
      </div>
    </section>
  );
}
