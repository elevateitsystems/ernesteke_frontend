"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { cn } from "cn";
import { ChevronDown, MapPin, Search, SearchX, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { Breadcrumbs } from "@/components/shared/breadcrumbs";
import { Chip, SearchField } from "@/components/shared/controls";
import { PageHeader } from "@/components/shared/mobile";
import { Card, EmptyState } from "@/components/shared/ui";
import type { Service, ServiceKind } from "@/lib/types";
import { useAppSelector } from "@/store/hooks";
import { LocationDialog } from "../location-picker";
import { useStateName } from "../nav";
import { ServiceRow, ServiceTile } from "../service-cards";

type Kind = ServiceKind | "all";
const KINDS: { value: Kind; label: string; long: string }[] = [
  { value: "all", label: "All", long: "All cleaning" },
  { value: "home", label: "Home cleaning", long: "Home cleaning" },
  { value: "deep", label: "Deep clean", long: "Deep clean" },
  { value: "office", label: "Office", long: "Office cleaning" },
  { value: "move", label: "Move-in/out", long: "Move-in / move-out" },
];

type Sort = "rating" | "reviews" | "title";
interface Filters {
  areas: string[];
  topRated: boolean;
  available: boolean;
}
const NO_FILTERS: Filters = { areas: [], topRated: false, available: false };

function FilterFields({
  services,
  kind,
  onKind,
  filters,
  onChange,
}: {
  services: Service[];
  kind: Kind;
  onKind: (kind: Kind) => void;
  filters: Filters;
  onChange: (filters: Filters) => void;
}) {
  const areas = useAppSelector((s) => s.marketplace.areas);
  const row = "flex items-center gap-2.5 text-[13px]";
  return (
    <div className="flex flex-col divide-y divide-line [&>*]:py-4 [&>*:first-child]:pt-0 [&>*:last-child]:pb-0">
      <fieldset>
        <legend className="float-left mb-3 w-full text-[13px] font-bold">Service type</legend>
        <RadioGroup value={kind} onValueChange={(v) => onKind(v as Kind)} className="clear-both gap-3">
          {KINDS.map((k) => (
            <label key={k.value} className={cn(row, "cursor-pointer")}>
              <RadioGroupItem value={k.value} className="size-5" />
              {k.long}
            </label>
          ))}
        </RadioGroup>
      </fieldset>
      <fieldset>
        <legend className="float-left mb-3 w-full text-[13px] font-bold">Areas</legend>
        <div className="clear-both flex flex-col gap-3">
          {areas.map((area) => (
            <label key={area} className={cn(row, "cursor-pointer")}>
              <Checkbox
                className="size-5 rounded-[6px]"
                checked={filters.areas.includes(area)}
                onCheckedChange={(on) => onChange({ ...filters, areas: on ? [...filters.areas, area] : filters.areas.filter((a) => a !== area) })}
              />
              <span className="flex-1">{area}</span>
              <span className="text-[12px] text-subtle">{services.filter((s) => s.areas.includes(area)).length}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="float-left mb-3 w-full text-[13px] font-bold">Rating</legend>
        <RadioGroup value={filters.topRated ? "top" : "any"} onValueChange={(v) => onChange({ ...filters, topRated: v === "top" })} className="clear-both gap-3">
          {[["any", "Any rating"], ["top", "4.5 & up"]].map(([value, label]) => (
            <label key={value} className={cn(row, "cursor-pointer")}>
              <RadioGroupItem value={value} className="size-5" />
              <span className="text-amber">★</span> {label}
            </label>
          ))}
        </RadioGroup>
      </fieldset>
      <label className="flex cursor-pointer items-center justify-between text-[13px] font-semibold">
        Available this week
        <Switch checked={filters.available} onCheckedChange={(available) => onChange({ ...filters, available })} />
      </label>
    </div>
  );
}

export function ServicesScreen({ query, kind: initialKind, category, openFilters }: { query: string; kind: string; category: string; openFilters: boolean }) {
  const router = useRouter();
  const stateName = useStateName();
  const { services, providers, categories } = useAppSelector((s) => s.marketplace);
  const providerAvailable = useAppSelector((s) => s.session.provider.available);
  const [kind, setKind] = useState<Kind>(KINDS.some((k) => k.value === initialKind) ? (initialKind as Kind) : "all");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [sort, setSort] = useState<Sort>("rating");
  const [sheet, setSheet] = useState(openFilters);
  const [location, setLocation] = useState(false);
  const [search, setSearch] = useState(query);
  const [searching, setSearching] = useState(Boolean(query));
  const [seenQuery, setSeenQuery] = useState(query);
  // A new search from the header replaces whatever was typed here.
  if (query !== seenQuery) {
    setSeenQuery(query);
    setSearch(query);
    setSearching(Boolean(query));
  }

  const activeCategory = categories.find((c) => c.id === category) ?? categories[0];
  const visible = services.filter((s) => {
    const p = providers.find((x) => x.id === s.providerId);
    // The demo provider can list services while their verification is still in review.
    return s.published && s.category === activeCategory.name && p && (p.status === "verified" || p.id === "emeka");
  });
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const results = visible
    .filter((s) => {
      const p = providers.find((x) => x.id === s.providerId)!;
      const text = `${s.title} ${p.name} ${s.areas.join(" ")} ${s.category} ${s.description}`.toLowerCase();
      return (
        (kind === "all" || s.kind === kind) &&
        words.every((w) => text.includes(w)) &&
        (!filters.areas.length || filters.areas.some((a) => s.areas.includes(a))) &&
        (!filters.topRated || s.rating >= 4.5) &&
        (!filters.available || s.providerId !== "emeka" || providerAvailable)
      );
    })
    .sort((a, b) => (sort === "rating" ? b.rating - a.rating : sort === "reviews" ? b.reviewCount - a.reviewCount : a.title.localeCompare(b.title)));

  const clearAll = () => {
    setFilters(NO_FILTERS);
    setKind("all");
    setSearch("");
    if (query) router.replace("/services");
  };
  const applied = [
    ...(search.trim() ? [{ label: `“${search.trim()}”`, remove: () => { setSearch(""); if (query) router.replace("/services"); } }] : []),
    ...(kind !== "all" ? [{ label: KINDS.find((k) => k.value === kind)!.long, remove: () => setKind("all") }] : []),
    ...filters.areas.map((a) => ({ label: a, remove: () => setFilters({ ...filters, areas: filters.areas.filter((x) => x !== a) }) })),
    ...(filters.topRated ? [{ label: "4.5 & up", remove: () => setFilters({ ...filters, topRated: false }) }] : []),
    ...(filters.available ? [{ label: "Available this week", remove: () => setFilters({ ...filters, available: false }) }] : []),
  ];
  const summary = `${results.length} verified ${results.length === 1 ? "service" : "services"} · quotes are free`;
  const empty = (
    <EmptyState
      icon={SearchX}
      title={activeCategory.name === "Cleaning" ? "No services match" : `No ${activeCategory.name.toLowerCase()} providers yet`}
      body={activeCategory.name === "Cleaning" ? "Try removing a filter or searching for something else." : "We're onboarding providers. Cleaning is available now."}
    >
      <Button variant="soft" onClick={() => (activeCategory.name === "Cleaning" ? clearAll() : router.push("/services"))}>
        {activeCategory.name === "Cleaning" ? "Clear filters" : "Browse cleaning"}
      </Button>
    </EmptyState>
  );

  return (
    <>
      {/* Phones and tablets */}
      <div className="flex flex-col pb-6 lg:hidden">
        <PageHeader
          title={activeCategory.name}
          back="/"
          right={
            <Button variant="outline" size="icon" className="border-line" aria-label="Search" aria-expanded={searching} onClick={() => setSearching(!searching)}>
              <Search />
            </Button>
          }
        />
        {searching && <SearchField value={search} onChange={setSearch} placeholder="Search services or providers" className="mx-6 mt-1 border border-line bg-white" />}
        <div className="flex items-center justify-between px-6 py-2 text-[13px]">
          <button type="button" onClick={() => setLocation(true)} className="flex items-center gap-1.5">
            <MapPin className="size-4 text-teal" />
            <span className="font-semibold">{stateName}</span>
            <span className="text-gray">· {filters.areas.length ? filters.areas.join(", ") : "All areas"}</span>
            <ChevronDown className="size-4 text-gray" />
          </button>
          <button type="button" onClick={() => setSheet(true)} className="flex items-center gap-1.5 font-semibold">
            <SlidersHorizontal className="size-4" />
            Filters{applied.length > 0 && ` (${applied.length})`}
          </button>
        </div>
        <div className="no-scrollbar flex gap-2 overflow-x-auto px-6 py-1">
          {KINDS.map((k) => (
            <Chip key={k.value} selected={k.value === kind} onClick={() => setKind(k.value)}>{k.label}</Chip>
          ))}
        </div>
        <p className="px-6 pt-3 pb-3 text-[12px] text-gray" aria-live="polite">{summary}</p>
        {results.length ? (
          <ul className="grid grid-cols-1 gap-3.5 px-6 sm:grid-cols-2">{results.map((s) => <li key={s.id}><ServiceRow service={s} /></li>)}</ul>
        ) : empty}
      </div>

      {/* Desktop */}
      <div className="mx-auto hidden w-full max-w-[1248px] px-6 pt-7 pb-16 lg:block">
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: stateName, href: "/services" }, { label: activeCategory.name }]} />
        <div className="mt-6 flex items-end justify-between gap-4">
          <div>
            <h1 className="text-[32px] leading-10 font-extrabold tracking-[-0.64px]">{activeCategory.name} services in {stateName}</h1>
            <p className="mt-1 text-[14px] text-gray">{summary} and there are no fixed prices</p>
          </div>
          <div className="flex items-center gap-3 text-[13px] text-gray">
            Sort by
            <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
              <SelectTrigger aria-label="Sort by" className="h-9 w-44 rounded-full text-[13px]"><SelectValue /></SelectTrigger>
              <SelectContent position="popper">
                <SelectItem value="rating">Top rated</SelectItem>
                <SelectItem value="reviews">Most reviewed</SelectItem>
                <SelectItem value="title">Name (A–Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-[280px_minmax(0,1fr)] items-start gap-7">
          <Card className="p-5">
            <FilterFields services={visible} kind={kind} onKind={setKind} filters={filters} onChange={setFilters} />
          </Card>
          <div className="flex flex-col gap-4">
            {applied.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                {applied.map((a) => (
                  <button key={a.label} type="button" onClick={a.remove} className="flex h-8 items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 text-[12px] font-semibold text-teal-700" aria-label={`Remove filter ${a.label}`}>
                    {a.label}<X className="size-3.5" />
                  </button>
                ))}
                <Button variant="link" size="inline" className="ml-2 text-[12px]" onClick={clearAll}>Clear all</Button>
              </div>
            )}
            {results.length ? (
              <ul className="grid grid-cols-2 gap-5 xl:grid-cols-3">{results.map((s) => <li key={s.id}><ServiceTile service={s} /></li>)}</ul>
            ) : <Card>{empty}</Card>}
          </div>
        </div>
      </div>

      <Sheet open={sheet} onOpenChange={setSheet}>
        <SheetContent side="bottom" className="max-h-[85dvh] gap-0 rounded-t-[28px] bg-white">
          <SheetHeader className="px-6 pt-5">
            <SheetTitle className="text-[18px] font-bold">Filters</SheetTitle>
            <SheetDescription className="sr-only">Narrow down the list of services</SheetDescription>
          </SheetHeader>
          <div className="overflow-y-auto px-6 py-2">
            <FilterFields services={visible} kind={kind} onKind={setKind} filters={filters} onChange={setFilters} />
          </div>
          <div className="flex gap-3 border-t border-line px-6 py-4">
            <Button variant="outline" size="xl" className="flex-1" onClick={clearAll}>Clear all</Button>
            <Button size="xl" className="flex-[2]" onClick={() => setSheet(false)}>Show {results.length} results</Button>
          </div>
        </SheetContent>
      </Sheet>
      <LocationDialog open={location} onOpenChange={setLocation} />
    </>
  );
}
