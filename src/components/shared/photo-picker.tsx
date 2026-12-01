"use client";

import { useRef } from "react";
import { cn } from "cn";
import { Camera, X } from "lucide-react";
import { toast } from "sonner";
import { Photo } from "./ui";

/** Shrinks an uploaded image so it can be kept in browser storage with the rest of the demo data. */
async function toDataUrl(file: File, max = 640) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.75);
}

export function PhotoPicker({
  id,
  value,
  onChange,
  max = 6,
  addLabel = "Add photo",
  size = 80,
}: {
  id?: string;
  value: string[];
  onChange: (photos: string[]) => void;
  max?: number;
  addLabel?: string;
  size?: number;
}) {
  const input = useRef<HTMLInputElement>(null);

  async function add(files: FileList | File[]) {
    const images = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (!images.length) return toast.error("Choose an image file.");
    if (value.length + images.length > max) toast.info(`You can add up to ${max} photos.`);
    try {
      const next = await Promise.all(images.slice(0, max - value.length).map((f) => toDataUrl(f)));
      onChange([...value, ...next]);
    } catch {
      toast.error("That image couldn't be read. Try a JPG or PNG.");
    }
  }

  return (
    <div
      className="flex flex-wrap gap-2.5"
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault();
        add(e.dataTransfer.files);
      }}
    >
      {value.map((src, i) => (
        <div key={`${src.slice(-24)}-${i}`} className="relative overflow-hidden rounded-[14px]" style={{ width: size, height: size }}>
          <Photo src={src} alt={`Photo ${i + 1}`} sizes={`${size}px`} />
          <button
            type="button"
            onClick={() => onChange(value.filter((_, x) => x !== i))}
            className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-navy/75 text-white hover:bg-navy"
            aria-label={`Remove photo ${i + 1}`}
          >
            <X className="size-3.5" />
          </button>
        </div>
      ))}
      {value.length < max && (
        <button
          id={id}
          type="button"
          onClick={() => input.current?.click()}
          className={cn("flex flex-col items-center justify-center gap-1.5 rounded-[14px] border border-dashed border-dot bg-white text-[11px] font-semibold text-gray outline-none hover:border-teal focus-visible:ring-4 focus-visible:ring-teal/30")}
          style={{ width: size, height: size }}
        >
          <Camera className="size-5 text-teal" />
          {addLabel}
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) add(e.target.files);
          e.target.value = "";
        }}
      />
    </div>
  );
}
