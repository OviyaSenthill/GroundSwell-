import type { ReactNode } from "react";

const styles = {
  filled:
    "bg-accent text-foam hover:bg-lagoon-deep hover:shadow-[0_0_36px_-6px_rgb(37_159_175/0.6)]",
  outline:
    "border border-accent/60 bg-foam/70 text-fg hover:border-accent hover:bg-foam",
};

const sizes = {
  sm: "min-h-11 px-5 text-sm",
  md: "min-h-13 px-7 text-base",
};

export function ButtonLink({
  href,
  children,
  variant = "filled",
  size = "md",
  className = "",
  onClick,
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof styles;
  size?: keyof typeof sizes;
  className?: string;
  onClick?: () => void;
}) {
  return (
    <a
      href={href}
      onClick={onClick}
      className={`inline-flex items-center justify-center whitespace-nowrap rounded-full font-medium transition duration-500 ease-swell ${styles[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </a>
  );
}
