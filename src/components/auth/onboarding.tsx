"use client";

import { useState } from "react";
import Link from "next/link";
import { cn } from "cn";
import { ArrowRight, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/shared/brand";
import { BottomBar } from "@/components/shared/mobile";
import { Photo } from "@/components/shared/ui";

const SLIDES = [
  { image: "/images/banner_couple.jpg", lead: "A cleaner home, without the ", accent: "guesswork", body: "Request a trusted cleaner, chat, approve an official quotation and pay only after the job is done.", badge: ["ID-verified pros", "Across Lagos"] },
  { image: "/images/banner_cleaner.jpg", lead: "Chat before you ", accent: "commit", body: "Share photos, agree the details and receive an official quotation in the app.", badge: ["Official quotes", "No fixed prices"] },
  { image: "/images/office_clean.jpg", lead: "Pay after the job is ", accent: "done", body: "Confirm you're happy with the work, then pay securely through Paystack.", badge: ["Pay on completion", "You stay in control"] },
];

export function OnboardingScreen() {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-offwhite lg:my-6 lg:min-h-[calc(100dvh-48px)] lg:overflow-hidden lg:rounded-[32px] lg:shadow-sheet">
      <div className="relative h-[56dvh] min-h-[360px]">
        <Photo src={slide.image} alt="" sizes="480px" eager />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/40 via-transparent via-40% to-offwhite" />
        <Logo size={34} tone="photo" className="absolute top-6 left-6" />
        <div className="absolute right-5 bottom-20 flex items-center gap-2.5 rounded-[16px] bg-white py-2.5 pr-4 pl-3 shadow-sheet">
          <BadgeCheck className="size-6 fill-teal text-white" />
          <p className="text-[12px] leading-4"><strong className="block">{slide.badge[0]}</strong><span className="text-gray">{slide.badge[1]}</span></p>
        </div>
      </div>
      <div className="relative -mt-8 flex flex-col gap-3 px-6 pb-6">
        <div className="flex gap-1.5">
          {SLIDES.map((s, i) => (
            <button key={s.image} type="button" aria-label={`Show slide ${i + 1}`} aria-current={i === index} onClick={() => setIndex(i)} className={cn("h-1.5 rounded-full transition-all", i === index ? "w-[22px] bg-teal" : "w-1.5 bg-dot")} />
          ))}
        </div>
        <h1 className="text-[28px] leading-9 font-extrabold tracking-[-0.7px]">{slide.lead}<span className="text-teal">{slide.accent}</span></h1>
        <p className="text-[14px] leading-[21px] text-gray">{slide.body}</p>
      </div>
      <BottomBar className="flex flex-col gap-3">
        <Button asChild size="xl"><Link href="/login"><ArrowRight />Get started</Link></Button>
        <Button asChild size="xl" variant="outline" className="border-0 text-teal shadow-cta"><Link href="/login">I already have an account</Link></Button>
      </BottomBar>
    </main>
  );
}
