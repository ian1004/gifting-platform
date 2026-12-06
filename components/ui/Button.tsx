import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & {
  /** "primary" = gold, for the one main action on a screen. "secondary" = outline. */
  variant?: "primary" | "secondary";
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-5 py-3 text-body font-semibold " +
  "transition-[transform,background-color,border-color] duration-150 active:scale-[0.97] " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent " +
  "disabled:pointer-events-none disabled:opacity-50 cursor-pointer";

const variants = {
  primary: "bg-accent text-on-accent hover:bg-accent/90",
  secondary: "border border-line text-foreground hover:border-muted",
};

export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return <button type={type} className={`${base} ${variants[variant]} ${className}`} {...props} />;
}
