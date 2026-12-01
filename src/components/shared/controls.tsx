"use client";

import { cn } from "cn";
import { Check, Search } from "lucide-react";

export function Chip({
  selected,
  tone = "navy",
  className,
  children,
  ...props
}: React.ComponentProps<"button"> & { selected?: boolean; tone?: "navy" | "teal" }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold whitespace-nowrap transition outline-none focus-visible:ring-4 focus-visible:ring-teal/30",
        selected
          ? tone === "navy"
            ? "border-navy bg-navy text-white"
            : "border-teal-200 bg-teal-50 text-teal-700"
          : "border-line bg-white text-navy hover:border-teal-200",
        className,
      )}
      {...props}
    >
      {selected && tone === "teal" && <Check className="size-3.5" />}
      {children}
    </button>
  );
}

export interface Option<T extends string> {
  value: T;
  label: React.ReactNode;
}

/** Pill switcher with a raised thumb. */
export function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("flex rounded-full bg-surface p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-9 min-w-0 flex-auto truncate rounded-full px-1.5 text-[12px] font-semibold transition outline-none focus-visible:ring-4 focus-visible:ring-teal/30 sm:px-3 sm:text-[13px]",
            o.value === value ? "bg-white text-navy shadow-thumb" : "text-gray hover:text-navy",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function UnderlineTabs<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={cn("no-scrollbar flex gap-6 overflow-x-auto border-b border-line", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "relative pb-3 text-[14px] font-semibold whitespace-nowrap outline-none focus-visible:text-teal",
            o.value === value ? "text-navy after:absolute after:inset-x-0 after:-bottom-px after:h-[3px] after:rounded-full after:bg-teal" : "text-gray hover:text-navy",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SearchField({
  value,
  onChange,
  placeholder,
  className,
  inputClassName,
  children,
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  inputClassName?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={cn("flex h-11 items-center gap-2.5 rounded-full bg-canvas pr-1.5 pl-4 focus-within:shadow-focus", className)}>
      <Search className="size-[18px] shrink-0 text-gray" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={cn("h-full min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-subtle [&::-webkit-search-cancel-button]:hidden", inputClassName)}
      />
      {children}
    </div>
  );
}
