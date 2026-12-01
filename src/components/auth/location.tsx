"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Map } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LocationFields, useLocationDraft } from "@/components/customer/location-picker";
import { BottomBar } from "@/components/shared/mobile";
import { IconTile } from "@/components/shared/ui";
import { useAppDispatch } from "@/store/hooks";
import { sessionActions } from "@/store/slices/session";

export function LocationScreen() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [draft, setDraft] = useLocationDraft();

  const confirm = () => {
    dispatch(sessionActions.setLocation(draft));
    toast.success(`Showing services around ${draft.area}.`);
    router.push("/");
  };

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-offwhite bg-glow lg:my-6 lg:min-h-0 lg:overflow-hidden lg:rounded-[32px] lg:shadow-sheet">
      <div className="flex justify-end px-6 pt-4"><Link href="/" className="text-[13px] text-gray hover:text-navy">Skip</Link></div>
      <div className="flex flex-col gap-5 px-6 pt-4 pb-6">
        <IconTile icon={Map} className="size-14 rounded-[18px]" />
        <div>
          <h1 className="text-[28px] leading-9 font-extrabold tracking-[-0.7px]">Where do you need help?</h1>
          <p className="pt-2 text-[14px] leading-[21px] text-gray">We&apos;ll show services and providers near you. You can change this anytime.</p>
        </div>
        <LocationFields draft={draft} onChange={setDraft} />
      </div>
      <BottomBar><Button size="xl" className="w-full" onClick={confirm}>Continue</Button></BottomBar>
    </main>
  );
}
