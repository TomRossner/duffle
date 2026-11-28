import { Button as ButtonPrimitive } from "@base-ui/react/button"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "cn"

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-transparent bg-clip-padding text-base font-medium sm:text-sm whitespace-nowrap transition-[background-color,color,box-shadow,transform,border-color] duration-200 ease-out outline-none select-none focus-visible:ring-4 focus-visible:ring-ring/30 active:not-aria-[haspopup]:scale-[0.97] disabled:pointer-events-none disabled:cursor-default disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-[1.125rem] sm:[&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.16),0_6px_16px_-8px_var(--primary)] hover:bg-[color-mix(in_oklch,var(--primary),black_8%)] dark:hover:bg-[color-mix(in_oklch,var(--primary),white_10%)]",
        /** The one main action on a screen, in the logo's orange. */
        cta: "bg-cta font-semibold text-cta-foreground shadow-[inset_0_1px_0_oklch(1_0_0/0.25),0_8px_20px_-8px_var(--cta)] hover:bg-[color-mix(in_oklch,var(--cta),black_7%)] hover:shadow-[inset_0_1px_0_oklch(1_0_0/0.25),0_12px_26px_-10px_var(--cta)] dark:hover:bg-[color-mix(in_oklch,var(--cta),white_8%)]",
        outline:
          "border-border bg-card shadow-[0_1px_2px_var(--shadow-color-1)] hover:border-[color-mix(in_oklch,var(--primary),var(--border)_65%)] hover:bg-secondary/60 aria-expanded:bg-secondary",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--primary)_12%)] aria-expanded:bg-[color-mix(in_oklch,var(--secondary),var(--primary)_12%)]",
        ghost:
          "text-foreground/80 hover:bg-secondary hover:text-foreground aria-expanded:bg-secondary aria-expanded:text-foreground",
        destructive:
          "bg-destructive/10 text-destructive hover:bg-destructive/15 focus-visible:ring-destructive/25 dark:bg-destructive/20 dark:hover:bg-destructive/30",
        danger:
          "bg-destructive text-white shadow-[0_8px_18px_-10px_var(--destructive)] hover:bg-[color-mix(in_oklch,var(--destructive),black_8%)] focus-visible:ring-destructive/30",
        link: "rounded-md text-primary underline-offset-4 hover:underline",
      },
      size: {
        default:
          "h-11 gap-2 px-5 has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4 sm:h-9 sm:gap-1.5 sm:px-4 sm:has-data-[icon=inline-end]:pe-3 sm:has-data-[icon=inline-start]:ps-3",
        xs: "h-8 gap-1 px-3 text-sm sm:h-7 sm:px-2.5 sm:text-xs [&_svg:not([class*='size-'])]:size-3.5 sm:[&_svg:not([class*='size-'])]:size-3",
        sm: "h-10 gap-1.5 px-4 text-[0.9375rem] sm:h-8 sm:gap-1 sm:px-3 sm:text-[0.8125rem] [&_svg:not([class*='size-'])]:size-4 sm:[&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-12 gap-2 px-6 text-base sm:h-11 sm:px-6 sm:text-[0.95rem]",
        icon: "size-11 sm:size-9",
        "icon-xs": "size-8 sm:size-7 [&_svg:not([class*='size-'])]:size-3.5 sm:[&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-10 sm:size-8",
        "icon-lg": "size-12 sm:size-11",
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
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
