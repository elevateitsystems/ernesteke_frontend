"use client";

import Link from "next/link";
import { cn } from "cn";
import { Heart, MapPin, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Avatar, Card, Photo, Rating, VerifiedBadge } from "@/components/shared/ui";
import type { Service } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sessionActions } from "@/store/slices/session";

export const useProvider = (id: string) => useAppSelector((s) => s.marketplace.providers.find((p) => p.id === id));

export function FavouriteButton({ serviceId, className }: { serviceId: string; className?: string }) {
  const dispatch = useAppDispatch();
  const on = useAppSelector((s) => s.session.favourites.includes(serviceId));
  return (
    <Button
      variant="outline"
      size="icon-sm"
      className={cn("border-0 shadow-card", className)}
      aria-pressed={on}
      aria-label={on ? "Remove from saved" : "Save service"}
      onClick={() => {
        dispatch(sessionActions.toggleFavourite(serviceId));
        toast(on ? "Removed from saved services." : "Saved to your favourites.");
      }}
    >
      <Heart className={cn(on && "fill-danger text-danger")} />
    </Button>
  );
}

/** Horizontal listing card used on phones. */
export function ServiceRow({ service }: { service: Service }) {
  const provider = useProvider(service.providerId);
  if (!provider) return null;
  return (
    <Card className="relative flex gap-3.5 p-3">
      <div className="relative min-h-[116px] w-[104px] shrink-0 overflow-hidden rounded-[14px]">
        <Photo src={service.image} alt="" sizes="104px" />
        <VerifiedBadge className="absolute top-1.5 left-1.5" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h2 className="text-[15px] leading-5 font-semibold">
          <Link href={`/services/${service.id}`} className="after:absolute after:inset-0">{service.title}</Link>
        </h2>
        <p className="flex items-center gap-2 text-[12px]"><Avatar src={provider.avatar} alt="" size={20} />{provider.name}</p>
        <Rating value={service.rating} count={service.reviewCount} />
        <p className="flex items-center gap-1 text-[12px] text-gray"><MapPin className="size-3.5 shrink-0" />{service.areas.join(", ")}</p>
        <Button asChild variant="soft" size="sm" className="relative mt-1 self-end">
          <Link href={`/services/${service.id}/request`}>Request quote</Link>
        </Button>
      </div>
    </Card>
  );
}

/** Photo-first card used in the desktop grid. */
export function ServiceTile({ service, preview }: { service: Service; preview?: boolean }) {
  const provider = useProvider(service.providerId);
  if (!provider) return null;
  return (
    <Card className="relative flex h-full flex-col overflow-hidden">
      <div className="relative h-[180px] bg-surface">
        {service.image && <Photo src={service.image} alt="" sizes="(min-width: 1024px) 282px, 50vw" />}
        <VerifiedBadge className="absolute top-3 left-3" />
        {!preview && <FavouriteButton serviceId={service.id} className="absolute top-3 right-3 z-10" />}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="text-[15px] leading-5 font-semibold">
          {preview ? service.title : <Link href={`/services/${service.id}`} className="after:absolute after:inset-0">{service.title}</Link>}
        </h2>
        <p className="flex items-center gap-2 text-[12px] font-medium"><Avatar src={provider.avatar} alt="" size={22} />{provider.name}</p>
        <Rating value={service.rating} count={service.reviewCount} suffix="reviews" />
        <p className="flex items-center gap-1 text-[12px] text-gray"><MapPin className="size-3.5 shrink-0" />{service.areas.join(", ") || "Choose areas"}</p>
        <div className="relative mt-auto flex gap-2 pt-1">
          {preview ? (
            <>
              <span className="flex size-9 items-center justify-center rounded-full border border-line"><MessageCircle className="size-4" /></span>
              <span className="flex h-9 flex-1 items-center justify-center rounded-full bg-teal-50 text-[13px] font-semibold text-teal">Request quote</span>
            </>
          ) : (
            <>
              <Button asChild variant="outline" size="icon" className="size-9">
                <Link href={`/messages/${provider.id}`} aria-label={`Chat with ${provider.name}`}><MessageCircle className="size-4" /></Link>
              </Button>
              <Button asChild variant="soft" size="sm" className="flex-1">
                <Link href={`/services/${service.id}/request`}>Request quote</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}
