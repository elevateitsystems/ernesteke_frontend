"use client";

import Link from "next/link";
import { CircleAlert, Clock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BottomBar } from "@/components/shared/mobile";
import { Avatar, Card, StatusBadge } from "@/components/shared/ui";
import { Timeline, type Step } from "@/components/shared/timeline";
import { DEMO_PROVIDER_ID } from "@/data/seed";
import { firstName } from "@/lib/format";
import { useAppSelector } from "@/store/hooks";

export function VerificationScreen() {
  const me = useAppSelector((s) => s.marketplace.providers.find((p) => p.id === DEMO_PROVIDER_ID))!;
  const approved = me.status === "verified";
  const pending = me.status === "pending";
  const title = approved ? "You're verified" : pending ? "Verification in progress" : me.status === "suspended" ? "Account suspended" : "Verification declined";
  const body = approved
    ? `Congratulations, ${firstName(me.name)}! Your profile is live and customers can send you requests.`
    : pending
      ? `Thanks, ${firstName(me.name)}! Our team is checking your documents. We'll notify you in the app and by email once you're approved.`
      : "Contact support for details, or submit your documents again.";
  const steps: Step[] = [
    { title: "Account created", detail: `${me.name} · ${me.business}`, state: "done" },
    { title: "Documents submitted", detail: me.documents.map((d) => d.name).join(" and "), state: "done" },
    { title: "Admin review", detail: pending ? "In progress" : approved ? "Approved" : "Not approved", state: pending ? "current" : approved ? "done" : "current" },
    { title: "Profile goes live", detail: "Start receiving job requests", state: approved ? "done" : "todo" },
  ];
  const Icon = approved || pending ? ShieldCheck : CircleAlert;

  return (
    <>
      <div className="flex flex-col items-center gap-4 px-6 pt-12 pb-6 text-center">
        <span className="relative flex size-[112px] items-center justify-center rounded-full bg-teal-50">
          <span className="flex size-[72px] items-center justify-center rounded-[22px] bg-brand-gradient text-white shadow-cta"><Icon className="size-8" /></span>
          {pending && <span className="absolute top-3 right-3 flex size-7 items-center justify-center rounded-full bg-amber ring-2 ring-white"><Clock className="size-4" /></span>}
        </span>
        <h1 className="text-[24px] leading-8 font-extrabold tracking-[-0.5px]" aria-live="polite">{title}</h1>
        <p className="max-w-[300px] text-[13px] leading-5 text-gray">{body}</p>
        <Card className="w-full p-5 text-left"><Timeline steps={steps} /></Card>
        {pending && (
          <p className="text-[12px] text-gray">Demo: <Link href="/admin/providers" className="font-bold text-teal">open the admin dashboard</Link> to approve this provider.</p>
        )}
      </div>
      <BottomBar className="flex flex-col gap-3">
        {approved ? (
          <Button asChild size="xl"><Link href="/provider">Go to dashboard</Link></Button>
        ) : pending ? (
          <Button asChild size="xl"><Link href="/provider">Explore the provider app</Link></Button>
        ) : (
          <Button asChild size="xl"><Link href="/provider/register">Submit again</Link></Button>
        )}
        <Dialog>
          <DialogTrigger asChild><Button variant="outline" size="xl" className="shadow-cta lg:shadow-none">Preview my profile</Button></DialogTrigger>
          <DialogContent>
            <DialogTitle>Your public profile</DialogTitle>
            <DialogDescription>This is how customers will see you.</DialogDescription>
            <div className="flex flex-col items-center gap-2 text-center">
              <Avatar src={me.avatar} alt="" size={80} verified={approved} />
              <p className="text-[18px] font-bold">{me.name}</p>
              <p className="text-[13px] text-gray">{me.business}</p>
              <StatusBadge tone={approved ? "success" : "warning"}>{approved ? "ID verified" : "Not yet verified"}</StatusBadge>
              <ul className="mt-1 flex flex-wrap justify-center gap-2">{me.areas.map((a) => <li key={a} className="rounded-full border border-line px-3 py-1.5 text-[12px] font-semibold">{a}</li>)}</ul>
            </div>
          </DialogContent>
        </Dialog>
        <Button asChild variant="ghost" size="lg"><Link href="/info/contact">Contact support</Link></Button>
      </BottomBar>
    </>
  );
}
