import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type AlertTone = "error" | "success" | "info";

export interface AlertProps {
  tone?: AlertTone;
  children: ReactNode;
  className?: string;
}

const TONE_CLASSES: Record<AlertTone, string> = {
  error: "border-danger/30 bg-danger-soft text-danger",
  success: "border-sage/30 bg-sage-soft text-sage-dark",
  info: "border-sand bg-cream-dark/60 text-espresso",
};

export function Alert({ tone = "info", children, className }: AlertProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "rounded-xl border px-4 py-3 text-sm font-medium",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {children}
    </div>
  );
}

