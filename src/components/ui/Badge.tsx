import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone = "neutral" | "terracotta" | "sage" | "amber";

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  children: ReactNode;
  tone?: BadgeTone;
}

const TONE_CLASSES: Record<BadgeTone, string> = {
  neutral: "bg-cream-dark text-charcoal border-sand",
  terracotta: "bg-terracotta-soft text-terracotta-dark border-terracotta/20",
  sage: "bg-sage-soft text-sage-dark border-sage/20",
  amber: "bg-amber-soft text-espresso border-amber/25",
};

<<<<<<< HEAD
/**
 * Compact pill badge for recipe categories, tags, and difficulty labels.
 */
=======
>>>>>>> frontend/auth
export function Badge({
  children,
  tone = "neutral",
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium tracking-wide",
        TONE_CLASSES[tone],
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
