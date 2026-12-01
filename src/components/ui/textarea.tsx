import * as React from "react"
import { cn } from "cn"

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "flex field-sizing-content min-h-24 w-full rounded-[14px] border border-line bg-white px-4 py-3.5 text-[14px] leading-[21px] text-navy transition outline-none placeholder:text-subtle focus-visible:border-teal focus-visible:shadow-focus disabled:cursor-not-allowed disabled:bg-surface aria-invalid:border-danger",
        className
      )}
      {...props}
    />
  )
}

export { Textarea }
