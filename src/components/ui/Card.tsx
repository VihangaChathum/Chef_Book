import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
<<<<<<< HEAD
  interactive?: boolean;
}

/**
 * Elevated surface card for recipes, categories, and feature blocks.
 */
export function Card({
  children,
  interactive = false,
  className,
  ...props
}: CardProps) {
=======
}

export function Card({ children, className, ...props }: CardProps) {
>>>>>>> frontend/auth
  return (
    <div
      className={cn(
        "rounded-2xl border border-sand bg-surface shadow-[var(--shadow-card)]",
<<<<<<< HEAD
        interactive &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-card-hover)]",
=======
>>>>>>> frontend/auth
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
<<<<<<< HEAD
    <div className={cn("px-5 pt-5", className)} {...props}>
=======
    <div className={cn("px-6 pt-6", className)} {...props}>
>>>>>>> frontend/auth
      {children}
    </div>
  );
}

export function CardContent({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
<<<<<<< HEAD
    <div className={cn("p-5", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  children,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex items-center justify-between border-t border-sand/70 px-5 py-3.5",
        className,
      )}
      {...props}
    >
=======
    <div className={cn("p-6", className)} {...props}>
>>>>>>> frontend/auth
      {children}
    </div>
  );
}
