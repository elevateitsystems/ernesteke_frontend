"use client";

import { useState } from "react";
import { cn } from "cn";
import { Check, Map, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Chip, SearchField } from "@/components/shared/controls";
import { IconTile } from "@/components/shared/ui";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { sessionActions } from "@/store/slices/session";

/** State search, state rows and area chips. Used by the location screen and the desktop modal. */
export function useLocationDraft() {
  const { stateId, area } = useAppSelector((s) => s.session);
  const [draft, setDraft] = useState({ stateId, area });
  return [draft, setDraft] as const;
}

export function LocationFields({
  draft,
  onChange,
}: {
  draft: { stateId: string; area: string };
  onChange: (draft: { stateId: string; area: string }) => void;
}) {
  const { states, areas } = useAppSelector((s) => s.marketplace);
  const [query, setQuery] = useState("");
  const matches = states.filter((s) => s.name.toLowerCase().includes(query.trim().toLowerCase()));
  const selected = states.find((s) => s.id === draft.stateId);

  return (
    <div className="flex flex-col gap-3">
      <SearchField value={query} onChange={setQuery} placeholder="Search state" className="h-12 rounded-[14px] border border-line bg-white" />
      <ul className="flex flex-col gap-2.5" aria-label="States">
        {matches.map((s) => {
          const on = s.id === draft.stateId;
          return (
            <li key={s.id}>
              <button
                type="button"
                aria-pressed={on}
                aria-disabled={!s.live}
                onClick={() => (s.live ? onChange({ ...draft, stateId: s.id }) : toast.info(`${s.name} is coming soon.`))}
                className={cn(
                  "flex w-full items-center gap-3 rounded-[16px] border px-3.5 py-3 text-left transition outline-none focus-visible:ring-4 focus-visible:ring-teal/30",
                  on ? "border-teal bg-teal-50" : "border-line bg-white hover:border-teal-200",
                )}
              >
                <IconTile icon={MapPin} tone={on ? "success" : "neutral"} className={cn("size-9", on && "bg-white")} />
                <span className="flex-1">
                  <span className={cn("block text-[14px] leading-5 font-semibold", !s.live && "text-gray")}>{s.name}</span>
                  <span className={cn("block text-[12px] leading-4", s.live ? "text-teal" : "text-gray")}>{s.live ? "Live now" : "Coming soon"}</span>
                </span>
                <span className={cn("flex size-[22px] items-center justify-center rounded-full border", on ? "border-teal bg-teal text-white" : "border-line-strong")}>
                  {on && <Check className="size-3.5" />}
                </span>
              </button>
            </li>
          );
        })}
        {!matches.length && <li className="py-4 text-center text-[13px] text-gray">No state matches “{query}”.</li>}
      </ul>
      {selected?.id === "lagos" && (
        <fieldset className="mt-1">
          <legend className="mb-2.5 text-[13px] font-semibold">Your area in {selected.name}</legend>
          <div className="flex flex-wrap gap-2">
            {areas.map((a) => (
              <Chip key={a} tone="teal" selected={a === draft.area} onClick={() => onChange({ ...draft, area: a })}>
                {a}
              </Chip>
            ))}
          </div>
        </fieldset>
      )}
    </div>
  );
}

function ModalBody({ onDone }: { onDone: () => void }) {
  const dispatch = useAppDispatch();
  const [draft, setDraft] = useLocationDraft();
  return (
    <>
      <LocationFields draft={draft} onChange={setDraft} />
      <Button
        size="xl"
        className="w-full"
        onClick={() => {
          dispatch(sessionActions.setLocation(draft));
          toast.success(`Showing services around ${draft.area}.`);
          onDone();
        }}
      >
        Confirm
      </Button>
    </>
  );
}

export function LocationDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="flex-row items-start gap-3 pr-8 text-left">
          <IconTile icon={Map} className="size-11" />
          <div>
            <DialogTitle>Where do you need help?</DialogTitle>
            <DialogDescription className="text-[12px] leading-[17px]">
              Alihome is live in Lagos. More states are coming soon. You can change this anytime.
            </DialogDescription>
          </div>
        </DialogHeader>
        <ModalBody onDone={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
