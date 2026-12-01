"use client";

import { useId } from "react";
import { Controller, type Control, type FieldPath, type FieldValues } from "react-hook-form";
import { cn } from "cn";

export interface FieldRenderProps {
  id: string;
  value: never;
  onChange: (value: unknown) => void;
  onBlur: () => void;
  ref: React.Ref<never>;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
}

/** Label, control, hint and validation message wired to React Hook Form. */
export function FormField<T extends FieldValues>({
  control,
  name,
  label,
  optional,
  hint,
  className,
  children,
}: {
  control: Control<T>;
  name: FieldPath<T>;
  label?: React.ReactNode;
  optional?: string;
  hint?: string;
  className?: string;
  children: (field: FieldRenderProps) => React.ReactNode;
}) {
  const id = useId();
  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const error = fieldState.error?.message;
        const noteId = error || hint ? `${id}-note` : undefined;
        return (
          <div className={cn("flex flex-col gap-2", className)}>
            {label && (
              <label htmlFor={id} className="text-[13px] leading-[18px] font-semibold">
                {label}
                {optional && <span className="font-normal text-subtle"> ({optional})</span>}
              </label>
            )}
            {children({
              id,
              value: field.value as never,
              onChange: field.onChange,
              onBlur: field.onBlur,
              ref: field.ref,
              "aria-invalid": Boolean(error),
              "aria-describedby": noteId,
            })}
            {noteId && (
              <p id={noteId} role={error ? "alert" : undefined} className={cn("text-[12px] leading-4", error ? "text-danger" : "text-gray")}>
                {error ?? hint}
              </p>
            )}
          </div>
        );
      }}
    />
  );
}
