import Image from "next/image";
import { cn } from "cn";

export function LogoMark({ size = 32, className }: { size?: number; className?: string }) {
  return <Image src="/brand/mark.svg" alt="" width={size} height={size} className={cn("shrink-0", className)} loading="eager" unoptimized />;
}

/** Mark plus wordmark. `tone` picks the wordmark colors for the background behind it. */
export function Logo({
  size = 32,
  tone = "light",
  className,
}: {
  size?: number;
  tone?: "light" | "navy" | "photo";
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-center", className)} style={{ gap: size * 0.25 }}>
      <LogoMark size={size} />
      <span className="font-extrabold tracking-[-0.03em]" style={{ fontSize: size * 0.69, lineHeight: 1 }}>
        <span className={tone === "light" ? "text-navy" : "text-white"}>ali</span>
        <span className={tone === "light" ? "text-teal" : tone === "navy" ? "text-teal-300" : "text-teal-100"}>home</span>
      </span>
      <span className="sr-only">Alihome</span>
    </span>
  );
}
