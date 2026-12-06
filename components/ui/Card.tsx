import type { ComponentProps } from "react";

type CardProps = ComponentProps<"div"> & {
  /**
   * "glow" = faint gold wash, for the card that matters most on a screen (e.g. "Who's next").
   * "plain" = simple outlined panel, for lists of many cards so the glow stays special.
   */
  variant?: "glow" | "plain";
};

const variants = {
  glow:
    "border border-accent/30 bg-[linear-gradient(160deg,color-mix(in_srgb,var(--color-accent)_16%,var(--color-surface))_0%,var(--color-surface)_55%)]",
  plain: "border border-line bg-surface",
};

export function Card({ variant = "glow", className = "", ...props }: CardProps) {
  return <div className={`rounded-card p-5 ${variants[variant]} ${className}`} {...props} />;
}
