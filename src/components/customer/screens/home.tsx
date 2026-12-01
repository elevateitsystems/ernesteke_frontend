"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/brand";
import { firstName } from "@/lib/format";
import { useAppSelector } from "@/store/hooks";
import { BannerCarousel, CategorySection, Hero, HowItWorks, OfferSection, PopularSection, TopProviderSection } from "../home-sections";
import { LocationButton, NotificationButton } from "../nav";

export function HomeScreen() {
  const router = useRouter();
  const { name, isAuthenticated } = useAppSelector((s) => s.session);
  const [query, setQuery] = useState("");

  return (
    <div className="relative flex flex-col gap-8 overflow-x-clip pb-6 lg:mx-auto lg:w-full lg:max-w-[1248px] lg:gap-14 lg:px-6 lg:pt-8 lg:pb-16">
      <div className="flex flex-col gap-3.5 lg:hidden">
        <div className="relative flex flex-col gap-5 px-6 pt-4">
          <div aria-hidden className="pointer-events-none absolute -top-36 right-[-80px] size-[340px] rounded-full bg-teal/15 blur-[80px]" />
          <div className="relative flex items-center justify-between gap-2">
            <Logo size={32} />
            <div className="flex gap-2">
              <LocationButton />
              <NotificationButton />
            </div>
          </div>
          <div className="relative">
            <h1 className="text-[24px] leading-8 font-bold tracking-[-0.24px]">{isAuthenticated ? `Hi, ${firstName(name)}` : "Welcome to Alihome"}</h1>
            <p className="pt-1 text-[14px] leading-5 text-gray">What does your home need today?</p>
          </div>
          <form
            role="search"
            className="relative flex h-14 items-center gap-2.5 rounded-[18px] bg-white pr-2 pl-4 shadow-card focus-within:shadow-focus"
            onSubmit={(e) => {
              e.preventDefault();
              router.push(query.trim() ? `/services?q=${encodeURIComponent(query.trim())}` : "/services");
            }}
          >
            <Search className="size-5 shrink-0 text-gray" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} enterKeyHint="search" aria-label="Search services" placeholder="Search cleaning, plumbing, AC repair..." className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-gray" />
            <Button variant="navy" size="icon" className="rounded-[12px]" aria-label="Open filters" onClick={() => router.push("/services?filters=1")}>
              <SlidersHorizontal className="size-[18px]" />
            </Button>
          </form>
          {!isAuthenticated && (
            <Button variant="soft" onClick={() => router.push("/login")}>Log in or create an account</Button>
          )}
        </div>
        <BannerCarousel />
      </div>
      <div className="hidden lg:block">
        <Hero />
      </div>
      <CategorySection />
      <OfferSection />
      <PopularSection />
      <TopProviderSection />
      <HowItWorks />
    </div>
  );
}
