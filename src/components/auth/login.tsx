"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { ArrowRight, Mail } from "lucide-react";
import { toast } from "sonner";
import type { z } from "zod";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Logo, LogoMark } from "@/components/shared/brand";
import { Segmented } from "@/components/shared/controls";
import { FormField } from "@/components/shared/form";
import { BackButton } from "@/components/shared/mobile";
import { Photo } from "@/components/shared/ui";
import { AREAS } from "@/data/seed";
import { loginSchema, otpSchema } from "@/lib/schemas";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sessionActions } from "@/store/slices/session";

type Values = z.infer<typeof loginSchema>;

function NigeriaFlag() {
  return (
    <svg viewBox="0 0 18 12" className="h-3 w-[18px] rounded-[2px]" role="img" aria-label="Nigeria">
      <rect width="18" height="12" fill="#fff" />
      <rect width="6" height="12" fill="#008751" />
      <rect x="12" width="6" height="12" fill="#008751" />
    </svg>
  );
}

function CodeDialog({ target, onClose, onVerified }: { target: string; onClose: () => void; onVerified: () => void }) {
  const { control, handleSubmit } = useForm<z.infer<typeof otpSchema>>({ resolver: zodResolver(otpSchema), defaultValues: { code: "" } });
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Enter your code</DialogTitle>
          <DialogDescription>Demo only: no message is sent to {target}. Type any 6 digits to continue.</DialogDescription>
        </DialogHeader>
        <form noValidate onSubmit={handleSubmit(onVerified)} className="flex flex-col gap-4">
          <FormField control={control} name="code" label="6-digit code">
            {(f) => <Input {...f} inputMode="numeric" autoComplete="one-time-code" maxLength={6} placeholder="123456" className="text-center text-[22px] tracking-[0.4em]" />}
          </FormField>
          <Button type="submit" size="xl">Verify and continue</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function LoginScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const session = useAppSelector((s) => s.session);
  const [pending, setPending] = useState<Values | null>(null);
  const { control, handleSubmit, setValue } = useForm<Values>({
    resolver: zodResolver(loginSchema),
    defaultValues: { method: "phone", phone: session.phone, email: session.email, name: session.name, terms: true },
  });
  const method = useWatch({ control, name: "method" });

  function verified() {
    if (!pending) return;
    dispatch(sessionActions.signIn(pending.method === "phone" ? { name: pending.name, phone: pending.phone } : { name: pending.name, email: pending.email }));
    toast.success("You're signed in.");
    router.push("/location");
  }

  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-[43%_minmax(0,1fr)]">
      <aside className="relative hidden overflow-hidden lg:block">
        <Photo src="/images/banner_cleaner.jpg" alt="" sizes="43vw" eager />
        <div className="absolute inset-0 bg-gradient-to-b from-navy/20 via-navy/10 via-40% to-navy/85" />
        <Link href="/" className="absolute top-12 left-14"><Logo size={42} tone="photo" /></Link>
        <div className="absolute inset-x-14 bottom-12 flex flex-col gap-4 text-white">
          <p className="text-[40px] leading-[48px] font-extrabold tracking-[-1.2px]">Trusted cleaners across Lagos</p>
          <p className="max-w-[508px] text-[16px] leading-[26px] text-white/80">ID-verified providers, official quotations and payment only after the job is done.</p>
          <ul className="flex flex-wrap gap-2.5">
            {AREAS.filter((a) => a !== "Ajah").map((a) => <li key={a} className="rounded-full bg-white/15 px-3 py-2 text-[12px] leading-3 font-semibold">{a}</li>)}
          </ul>
        </div>
      </aside>
      <div className="flex justify-center px-6 py-4 lg:items-center lg:py-12">
        <div className="flex w-full max-w-[440px] flex-col gap-[22px]">
          <div className="flex flex-col gap-[22px] lg:hidden">
            <BackButton fallback="/onboarding" />
            <LogoMark size={48} />
          </div>
          <div>
            <h1 className="text-[28px] leading-9 font-extrabold tracking-[-0.7px] lg:text-[32px] lg:leading-10">Welcome to Alihome</h1>
            <p className="pt-1.5 text-[14px] leading-[21px] text-gray lg:text-[15px]">Log in or create an account to request services.</p>
          </div>
          <form noValidate onSubmit={handleSubmit(setPending)} className="flex flex-col gap-[22px]">
            <Segmented label="Sign in with" value={method} onChange={(v) => setValue("method", v)} options={[{ value: "phone", label: "Phone number" }, { value: "email", label: "Email" }]} />
            {method === "phone" ? (
              <FormField control={control} name="phone" label="Phone number" hint="We'll send a 6-digit code by SMS to verify your number.">
                {(f) => (
                  <div className="flex h-[52px] items-center gap-2.5 rounded-[14px] border border-line bg-white px-4 focus-within:border-teal focus-within:shadow-focus has-aria-invalid:border-danger">
                    <span className="flex items-center gap-1.5 border-r border-line pr-2.5 text-[14px] font-medium"><NigeriaFlag />+234</span>
                    <input {...f} type="tel" autoComplete="tel-national" className="h-full min-w-0 flex-1 bg-transparent text-[14px] font-medium outline-none" placeholder="803 412 7790" />
                  </div>
                )}
              </FormField>
            ) : (
              <FormField control={control} name="email" label="Email address" hint="We'll email you a 6-digit code.">
                {(f) => <Input {...f} type="email" autoComplete="email" placeholder="you@example.com" />}
              </FormField>
            )}
            <FormField control={control} name="name" label={<>Full name <span className="font-normal text-subtle">(new accounts)</span></>}>
              {(f) => <Input {...f} autoComplete="name" placeholder="Your name" />}
            </FormField>
            <FormField control={control} name="terms">
              {(f) => (
                <div className="flex items-center gap-2.5 text-[13px] text-gray">
                  <Checkbox id={f.id} checked={f.value as boolean} onCheckedChange={(v) => f.onChange(v === true)} aria-invalid={f["aria-invalid"]} />
                  <label htmlFor={f.id}>
                    I agree to Alihome&apos;s <Link href="/info/terms" className="font-bold text-teal">Terms</Link> and <Link href="/info/privacy" className="font-bold text-teal">Privacy Policy</Link>
                  </label>
                </div>
              )}
            </FormField>
            <Button type="submit" size="xl" className="mt-2 lg:mt-0"><ArrowRight />Continue</Button>
          </form>
          <p className="flex items-center gap-3 text-[12px] text-gray before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or continue with</p>
          <div className="grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              size="xl"
              className="shadow-cta lg:shadow-none"
              onClick={() => {
                dispatch(sessionActions.signIn({}));
                toast.success("Signed in with a demo Google account.");
                router.push("/location");
              }}
            >
              <Image src="/brand/google.svg" alt="" width={18} height={18} unoptimized />Google
            </Button>
            <Button variant="outline" size="xl" className="shadow-cta lg:shadow-none" onClick={() => setValue("method", "email")}><Mail />Email</Button>
          </div>
          <p className="text-center text-[13px] text-gray">
            Are you a cleaner? <Link href="/provider/register" className="font-bold text-teal">Join as a provider</Link>
          </p>
        </div>
      </div>
      {pending && <CodeDialog target={pending.method === "phone" ? `+234 ${pending.phone}` : pending.email} onClose={() => setPending(null)} onVerified={verified} />}
    </main>
  );
}
