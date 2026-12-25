import type { HTMLAttributes } from "react";

export function Card({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`h-full rounded-card border border-line bg-card transition duration-700 ease-swell hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_0_44px_-12px_rgb(37_159_175/0.45)] ${className}`}
      {...props}
    />
  );
}
