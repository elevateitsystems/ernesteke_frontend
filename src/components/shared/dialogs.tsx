"use client";

import { useState } from "react";
import { Phone } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { IconTile } from "./ui";

/** Shows a number with a tel: link. The numbers are made up for the demo. */
export function CallButton({ name, phone, children }: { name: string; phone: string; children: React.ReactNode }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="text-center">
        <DialogHeader className="items-center">
          <IconTile icon={Phone} className="size-14 rounded-full" />
          <DialogTitle>Call {name}</DialogTitle>
          <DialogDescription>This is a demo number, so please don&apos;t actually dial it.</DialogDescription>
        </DialogHeader>
        <p className="text-[24px] font-extrabold tracking-tight">{phone}</p>
        <div className="flex gap-3">
          <Button
            variant="outline"
            size="lg"
            className="flex-1"
            onClick={() =>
              navigator.clipboard?.writeText(phone).then(
                () => toast.success("Number copied."),
                () => toast.error("Couldn't copy the number."),
              )
            }
          >
            Copy number
          </Button>
          <Button asChild variant="flat" size="lg" className="flex-1">
            <a href={`tel:${phone.replace(/\s/g, "")}`}>Call now</a>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ConfirmDialog({
  title,
  description,
  confirmLabel,
  destructive,
  onConfirm,
  children,
}: {
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel className={buttonVariants({ variant: "outline", size: "lg" })}>Not now</AlertDialogCancel>
          <AlertDialogAction className={buttonVariants({ variant: destructive ? "danger" : "flat", size: "lg" })} onClick={onConfirm}>
            {confirmLabel}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
