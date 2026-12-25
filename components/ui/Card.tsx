import type { HTMLAttributes } from "react";

export function Card({
  className = "",
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`h-full rounded-card border border-glass/15 bg-ink/45 transition duration-700 ease-swell hover:-translate-y-1 hover:border-glass/50 hover:shadow-[0_0_44px_-14px_rgb(143_220_207/0.4)] ${className}`}
      {...props}
    />
  );
}
