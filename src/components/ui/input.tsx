import * as React from "react"
import { cn } from "cn"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-[52px] w-full min-w-0 rounded-[14px] border border-line bg-white px-4 text-[14px] font-medium text-navy transition outline-none placeholder:font-normal placeholder:text-subtle focus-visible:border-teal focus-visible:shadow-focus disabled:cursor-not-allowed disabled:bg-surface aria-invalid:border-danger aria-invalid:focus-visible:shadow-[0_0_0_4px_rgba(209,52,56,0.12)]",
        className
      )}
      {...props}
    />
  )
}

export { Input }
