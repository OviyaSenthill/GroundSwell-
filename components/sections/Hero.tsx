"use client";

import { m } from "framer-motion";
import { ButtonLink } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/Typography";
import { SwellField } from "@/components/visuals/SwellField";
import { hero } from "@/content";

const ease = [0.22, 0.8, 0.24, 1] as const;

const fadeUp = (delay: number) => ({
  "data-motion": true,
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1.2, delay, ease },
});

export function Hero() {
  return (
    <section
      aria-labelledby="hero-heading"
      className="relative isolate flex min-h-svh flex-col justify-center overflow-hidden"
    >
      <SwellField />
      <div aria-hidden="true" className="hero-scrim absolute inset-0 -z-10" />
      <div className="shell pb-24 pt-28 lg:pt-32">
        <m.div {...fadeUp(0.1)}>
          <SectionLabel>{hero.label}</SectionLabel>
        </m.div>
        {/* The headline rises but never fades, so it paints immediately. */}
        <div className="text-scrim mt-6 w-fit [--scrim:0.5]">
          <m.h1
            id="hero-heading"
            data-motion
            initial={{ y: 28 }}
            animate={{ y: 0 }}
            transition={{ duration: 1.4, ease }}
            className="max-w-[13.2em] text-[clamp(2.6rem,min(6.6vw,11.4svh),6.875rem)] font-medium leading-[0.98] tracking-[-0.04em]"
          >
            {hero.headline}
          </m.h1>
        </div>
        <div className="text-scrim mt-7 max-w-[38rem] lg:mt-9">
          <m.p
            {...fadeUp(0.3)}
            className="text-base leading-relaxed text-mist sm:text-lg"
          >
            {hero.subhead}
          </m.p>
        </div>
        <m.div
          {...fadeUp(0.45)}
          className="mt-9 flex flex-col gap-3 sm:flex-row sm:gap-4 lg:mt-11"
        >
          <ButtonLink href={hero.primary.href}>{hero.primary.label}</ButtonLink>
          <ButtonLink href={hero.secondary.href} variant="outline">
            {hero.secondary.label}
          </ButtonLink>
        </m.div>
      </div>
    </section>
  );
}
