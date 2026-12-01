/** Small presentational pieces shared by all three experiences. */
import Image from "next/image";
import Link from "next/link";
import { cn } from "cn";
import { BadgeCheck, Star, type LucideIcon } from "lucide-react";

export function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("rounded-[20px] bg-white shadow-card", className)} {...props} />;
}

export type Tone = "success" | "info" | "warning" | "danger" | "navy" | "neutral";

const TONES: Record<Tone, string> = {
  success: "bg-teal-50 text-teal-700",
  info: "bg-info-50 text-info",
  warning: "bg-amber-50 text-amber-700",
  danger: "bg-danger-50 text-danger",
  navy: "bg-navy text-white",
  neutral: "bg-surface text-gray",
};

export function StatusBadge({
  tone = "neutral",
  dot = true,
  className,
  children,
}: {
  tone?: Tone;
  dot?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={cn("inline-flex h-6 w-fit shrink-0 items-center gap-[5px] rounded-full px-2.5 text-[11px] leading-[14px] font-semibold whitespace-nowrap", TONES[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

export function Avatar({
  src,
  alt,
  size = 40,
  verified,
  online,
  className,
}: {
  src: string;
  alt: string;
  size?: number;
  verified?: boolean;
  online?: boolean;
  className?: string;
}) {
  return (
    <span className={cn("relative inline-block shrink-0", className)} style={{ width: size, height: size }}>
      <Image src={src} alt={alt} width={size * 2} height={size * 2} className="size-full rounded-full object-cover object-top" />
      {verified && (
        <BadgeCheck className="absolute -right-1 -bottom-0.5 rounded-full fill-teal text-white" style={{ width: size * 0.4, height: size * 0.4 }} aria-label="Verified" />
      )}
      {online && <span className="absolute right-0 bottom-0 size-2.5 rounded-full border-2 border-white bg-teal" />}
    </span>
  );
}

export function VerifiedBadge({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-white py-1 pr-2 pl-1.5 text-[10px] leading-3 font-semibold text-navy shadow-card", className)}>
      <BadgeCheck className="size-3.5 fill-teal text-white" />
      Verified
    </span>
  );
}

export function Rating({ value, count, suffix, className }: { value: number; count?: number; suffix?: string; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 text-[13px] leading-[18px]", className)}>
      <Star className="size-3.5 fill-amber text-amber" />
      <span className="font-semibold text-navy">{value ? value.toFixed(1) : "New"}</span>
      {count !== undefined && <span className="text-[12px] text-gray">({count}{suffix ? ` ${suffix}` : ""})</span>}
    </span>
  );
}

export function Stars({ value, size = 12 }: { value: number; size?: number }) {
  return (
    <span className="inline-flex gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} style={{ width: size, height: size }} className={n <= value ? "fill-amber text-amber" : "text-dot"} />
      ))}
    </span>
  );
}

export function SectionHeader({
  title,
  suffix,
  href,
  action = "See all",
  className,
}: {
  title: string;
  /** Extra words that only fit in the desktop heading. */
  suffix?: string;
  href?: string;
  action?: string;
  className?: string;
}) {
  return (
    <div className={cn("flex items-center justify-between gap-4", className)}>
      <h2 className="text-[18px] leading-6 font-semibold lg:text-[24px] lg:leading-[34px] lg:font-bold lg:tracking-[-0.36px]">
        {title}
        {suffix && <span className="hidden lg:inline"> {suffix}</span>}
      </h2>
      {href && (
        <Link href={href} className="shrink-0 text-[13px] leading-[18px] font-semibold text-teal hover:underline">
          {action}
          <span className="hidden lg:inline"> →</span>
        </Link>
      )}
    </div>
  );
}

const NOTE_TONES = {
  teal: "bg-teal-50 text-teal-700",
  amber: "bg-amber-50 text-amber-700",
  surface: "bg-surface text-ink",
};

export function Note({
  icon: Icon,
  tone = "teal",
  className,
  children,
}: {
  icon: LucideIcon;
  tone?: keyof typeof NOTE_TONES;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex gap-2.5 rounded-[14px] px-3.5 py-3 text-[12px] leading-[17px]", NOTE_TONES[tone], className)}>
      <Icon className="mt-px size-4 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function IconTile({ icon: Icon, tone = "success", className }: { icon: LucideIcon; tone?: Tone; className?: string }) {
  return (
    <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-[12px]", TONES[tone], className)}>
      <Icon className="size-[18px]" />
    </span>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  children,
  className,
}: {
  icon: LucideIcon;
  title: string;
  body?: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-12 text-center", className)}>
      <IconTile icon={Icon} className="size-14 rounded-[18px]" />
      <div>
        <p className="text-[16px] font-bold">{title}</p>
        {body && <p className="mt-1 max-w-xs text-[13px] leading-5 text-gray">{body}</p>}
      </div>
      {children}
    </div>
  );
}

export function Detail({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-start justify-between gap-4 text-[13px] leading-5", className)}>
      <dt className="text-gray">{label}</dt>
      <dd className="text-right font-semibold">{children}</dd>
    </div>
  );
}

export function PhotoStrip({ photos, size = 56 }: { photos: string[]; size?: number }) {
  if (!photos.length) return null;
  return (
    <ul className="flex flex-wrap gap-2">
      {photos.map((src, i) => (
        <li key={`${src.slice(0, 40)}-${i}`} className="overflow-hidden rounded-[12px]" style={{ width: size * 1.1, height: size }}>
          <Image src={src} alt={`Job photo ${i + 1}`} width={size * 3} height={size * 3} className="size-full object-cover" unoptimized={src.startsWith("data:")} />
        </li>
      ))}
    </ul>
  );
}

/** Photo that fills its (relatively positioned) parent. */
export function Photo({
  src,
  alt,
  sizes = "(min-width: 1024px) 400px, 100vw",
  className,
  eager,
}: {
  src: string;
  alt: string;
  sizes?: string;
  className?: string;
  eager?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : undefined}
      unoptimized={src.startsWith("data:")}
      className={cn("object-cover", className)}
    />
  );
}
