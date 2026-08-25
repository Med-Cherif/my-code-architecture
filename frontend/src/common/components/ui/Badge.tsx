/* eslint-disable react-refresh/only-export-components */
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/common/utils/cn.utils";

const badgeVariants = cva(
  "h-5 gap-1 rounded-4xl border border-transparent px-2 py-0.5 text-xs font-medium transition-all has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3! group/badge inline-flex w-fit shrink-0 items-center justify-center overflow-hidden whitespace-nowrap focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none",
  {
    variants: {
      color: {
        primary: "",
        secondary: "",
        success: "",
        warning: "",
        destructive: "",
        default: "",
      },
      variant: {
        solid: "",
        soft: "",
        default: "",
      },
    },
    compoundVariants: [
      {
        variant: "solid",
        color: "primary",
        class: "bg-primary text-primary-foreground",
      },
      {
        variant: "solid",
        color: "secondary",
        class: "bg-secondary text-secondary-foreground",
      },
      {
        variant: "solid",
        color: "success",
        class: "bg-success text-success-foreground",
      },
      {
        variant: "solid",
        color: "warning",
        class: "bg-warning text-warning-foreground",
      },
      {
        variant: "solid",
        color: "destructive",
        class: "bg-destructive text-destructive-foreground",
      },
      {
        variant: "soft",
        color: "primary",
        class: "bg-primary/10 text-primary",
      },
      {
        variant: "soft",
        color: "secondary",
        class: "bg-secondary/10 text-secondary",
      },
      {
        variant: "soft",
        color: "success",
        class: "bg-success/10 text-success",
      },
      {
        variant: "soft",
        color: "warning",
        class: "bg-warning/10 text-warning",
      },
      {
        variant: "soft",
        color: "destructive",
        class: "bg-destructive/10 text-destructive",
      },
    ],
    defaultVariants: {
      color: "default",
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  color = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant, color }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
