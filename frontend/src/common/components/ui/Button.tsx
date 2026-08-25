/* eslint-disable react-refresh/only-export-components */
import { cva, type VariantProps } from "class-variance-authority";
import { Button as ButtonPrimitive } from "@base-ui/react/button";

import { cn } from "@/common/utils/cn.utils";
import { LuLoaderCircle } from "react-icons/lu";

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center cursor-pointer rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      color: {
        default: "",
        primary: "",
        secondary: "",
        success: "",
        destructive: "",
        warning: "",
      },
      variant: {
        solid: "",
        link: "underline",
        outline: "",
        ghost: "",
        muted: "bg-muted text-muted-foreground",
      },
      size: {
        sm: "h-8 px-3 py-2 text-xs gap-1 [&_svg:not([class*='size-'])]:size-3",
        md: "h-10 px-4 py-2 text-sm gap-1.5 [&_svg:not([class*='size-'])]:size-4",
        lg: "h-12 px-5 py-3 text-base gap-2 [&_svg:not([class*='size-'])]:size-4",
        "icon-sm":
          "size-8 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-4",
        "icon-md": "size-10 [&_svg:not([class*='size-'])]:size-5",
        "icon-lg": "size-12 [&_svg:not([class*='size-'])]:size-6",
      },
      radius: {
        md: "rounded-md",
        none: "rounded-none",
        full: "rounded-full",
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
        color: "destructive",
        class: "bg-destructive text-destructive-foreground",
      },
      {
        variant: "solid",
        color: "warning",
        class: "bg-warning text-warning-foreground",
      },
      {
        variant: "outline",
        color: "primary",
        class: "border-primary text-primary hover:bg-primary/10",
      },
      {
        variant: "outline",
        color: "secondary",
        class: "border-secondary text-secondary hover:bg-secondary/10",
      },
      {
        variant: "outline",
        color: "success",
        class: "border-success text-success hover:bg-success/10",
      },
      {
        variant: "outline",
        color: "destructive",
        class: "border-destructive text-destructive hover:bg-destructive/10",
      },
      {
        variant: "outline",
        color: "warning",
        class: "border-warning text-warning hover:bg-warning/10",
      },
      { variant: "link", color: "primary", class: "text-primary" },
      { variant: "link", color: "secondary", class: "text-secondary" },
      { variant: "link", color: "success", class: "text-success" },
      { variant: "link", color: "destructive", class: "text-destructive" },
      { variant: "link", color: "warning", class: "text-warning" },
      {
        variant: "ghost",
        color: "default",
        class:
          "hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50",
      },
      {
        variant: "ghost",
        color: "primary",
        class: "text-primary hover:bg-primary/10",
      },
      {
        variant: "ghost",
        color: "secondary",
        class: "text-secondary hover:bg-secondary/10",
      },
      {
        variant: "ghost",
        color: "success",
        class: "text-success hover:bg-success/10",
      },
      {
        variant: "ghost",
        color: "destructive",
        class: "text-destructive hover:bg-destructive/10",
      },
      {
        variant: "ghost",
        color: "warning",
        class: "text-warning hover:bg-warning/10",
      },
    ],
    defaultVariants: {
      variant: "solid",
      size: "md",
      color: "primary",
      radius: "md",
    },
  },
);

export type ButtonProps = ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    isLoading?: boolean;
  };

const Button = ({
  className,
  variant,
  size,
  color,
  radius,
  children,
  disabled,
  isLoading,
  ...props
}: ButtonProps) => {
  return (
    <ButtonPrimitive
      data-slot="button"
      disabled={disabled || isLoading}
      className={cn(
        buttonVariants({ variant, size, color, radius, className }),
      )}
      {...props}
    >
      {isLoading ? (
        props.render ? (
          children
        ) : (
          <>
            {children} <LuLoaderCircle className="animate-spin" />
          </>
        )
      ) : (
        children
      )}
    </ButtonPrimitive>
  );
};

export { Button, buttonVariants };
