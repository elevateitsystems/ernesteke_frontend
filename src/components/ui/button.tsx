import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-transparent font-semibold whitespace-nowrap transition outline-none select-none focus-visible:ring-4 focus-visible:ring-teal/30 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:bg-line disabled:text-subtle disabled:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.15em]",
  {
    variants: {
      variant: {
        default: "bg-teal text-white shadow-cta hover:bg-teal-700",
        flat: "bg-teal text-white hover:bg-teal-700",
        soft: "bg-teal-50 text-teal hover:bg-teal-200/60",
        outline: "border-line-strong bg-white text-navy hover:bg-surface",
        navy: "bg-navy text-white hover:bg-navy-800",
        danger: "bg-danger-50 text-danger hover:bg-danger/15",
        ghost: "text-teal hover:bg-teal-50",
        link: "rounded-sm text-teal underline-offset-4 hover:underline",
      },
      size: {
        xl: "h-[52px] px-[18px] text-[15px]",
        lg: "h-11 px-[18px] text-[14px]",
        default: "h-10 px-4 text-[13px]",
        sm: "h-9 px-4 text-[13px]",
        xs: "h-8 gap-1.5 px-3 text-[12px]",
        inline: "h-auto gap-1 p-0 text-[13px]",
        icon: "size-10 [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-8 [&_svg:not([class*='size-'])]:size-4",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  type,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      type={asChild ? type : (type ?? "button")}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

export { Button, buttonVariants }
