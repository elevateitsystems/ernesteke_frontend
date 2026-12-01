"use client";

import { useState } from "react";
import { cn } from "cn";
import { Segmented } from "@/components/shared/controls";
import { Card } from "@/components/shared/ui";
import { BOOKING_SERIES } from "@/data/admin";

type Range = keyof typeof BOOKING_SERIES;

/** One series, so the title names it and no legend is needed. The latest period is emphasised. */
export function BookingsChart() {
  const [range, setRange] = useState<Range>("year");
  const [active, setActive] = useState<number | null>(null);
  const { period, points } = BOOKING_SERIES[range];
  const max = Math.max(...points.map(([, v]) => v));
  const title = range === "week" ? "Bookings per day" : range === "month" ? "Bookings per week" : "Bookings per month";

  return (
    <Card className="flex min-w-0 flex-col gap-4 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[15px] font-bold">{title}</h2>
        <Segmented
          label="Chart range"
          value={range}
          onChange={(v) => { setRange(v); setActive(null); }}
          options={[{ value: "week", label: "Week" }, { value: "month", label: "Month" }, { value: "year", label: "Year" }]}
          className="w-[220px]"
        />
      </div>
      <figure>
        <figcaption className="sr-only">{title}. {period}. A table of the same figures follows.</figcaption>
        <div className="flex h-[210px] items-stretch gap-0.5" aria-hidden onMouseLeave={() => setActive(null)}>
          {points.map(([label, value], i) => (
            <div key={label} className="relative flex min-w-0 flex-1 flex-col items-center justify-end gap-2" onMouseEnter={() => setActive(i)} onClick={() => setActive(i)}>
              <div className="relative flex w-full flex-1 items-end justify-center border-b border-line">
                {active === i && (
                  <span className="pointer-events-none absolute z-10 -translate-y-2 rounded-[10px] bg-navy px-2.5 py-1.5 text-center whitespace-nowrap text-white shadow-sheet" style={{ bottom: `${(value / max) * 80}%` }}>
                    <span className="block text-[13px] leading-4 font-bold">{value}</span>
                    <span className="block text-[10px] leading-3 text-white/70">{label}</span>
                  </span>
                )}
                <span
                  className={cn("w-full max-w-6 rounded-t-[4px] transition-all", i === points.length - 1 ? "bg-gradient-to-b from-teal-400 to-teal-700" : active === i ? "bg-teal-200" : "bg-[#d5f0ec]")}
                  style={{ height: `${(value / max) * 86}%` }}
                />
              </div>
              <span className="truncate text-[11px] text-gray">{label}</span>
            </div>
          ))}
        </div>
        <table className="sr-only">
          <caption>{title}, {period}</caption>
          <thead><tr><th>Period</th><th>Bookings</th></tr></thead>
          <tbody>{points.map(([label, value]) => <tr key={label}><th scope="row">{label}</th><td>{value}</td></tr>)}</tbody>
        </table>
      </figure>
    </Card>
  );
}
