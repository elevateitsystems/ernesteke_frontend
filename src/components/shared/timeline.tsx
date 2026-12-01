import { cn } from "cn";
import { Check } from "lucide-react";

export interface Step {
  title: string;
  detail?: string;
  state: "done" | "current" | "todo";
}

export function Timeline({ steps, className }: { steps: Step[]; className?: string }) {
  return (
    <ol className={cn("flex flex-col", className)}>
      {steps.map((s, i) => (
        <li key={s.title} className="relative flex gap-3.5 pb-5 last:pb-0" aria-current={s.state === "current" ? "step" : undefined}>
          {i < steps.length - 1 && (
            <span className={cn("absolute top-6 bottom-0 left-[11px] w-0.5", s.state === "done" ? "bg-teal" : "bg-line")} />
          )}
          <span
            className={cn(
              "relative flex size-6 shrink-0 items-center justify-center rounded-full",
              s.state === "done" && "bg-teal text-white",
              s.state === "current" && "border-2 border-teal bg-white shadow-focus",
              s.state === "todo" && "bg-surface",
            )}
          >
            {s.state === "done" && <Check className="size-3.5" />}
            {s.state === "current" && <span className="size-2.5 rounded-full bg-teal" />}
          </span>
          <span className="min-w-0">
            <span className={cn("block text-[13px] leading-[18px] font-semibold", s.state === "todo" && "text-gray")}>{s.title}</span>
            {s.detail && <span className="block text-[12px] leading-4 text-gray">{s.detail}</span>}
          </span>
        </li>
      ))}
    </ol>
  );
}
