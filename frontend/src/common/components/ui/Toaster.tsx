"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

const Toaster: React.FC<ToasterProps> = ({ ...props }) => {
  return (
    <Sonner
      position="top-center"
      richColors
      className="toaster group"
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      {...props}
    />
  );
};

export { Toaster };
