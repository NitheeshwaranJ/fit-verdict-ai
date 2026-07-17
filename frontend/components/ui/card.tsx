import { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("rounded-2xl border border-base-line bg-base-raised", className)}
      {...props}
    />
  );
}

export function Badge({
  className,
  tone = "neutral",
  ...props
}: HTMLAttributes<HTMLSpanElement> & {
  tone?: "neutral" | "gold" | "teal" | "rust";
}) {
  const tones = {
    neutral: "bg-base border border-base-line text-ink-dim",
    gold: "bg-signal-gold/10 border border-signal-gold/30 text-signal-gold",
    teal: "bg-signal-teal/10 border border-signal-teal/30 text-signal-teal",
    rust: "bg-signal-rust/10 border border-signal-rust/30 text-signal-rust",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs uppercase tracking-wider",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}
