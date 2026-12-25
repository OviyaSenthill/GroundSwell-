"use client";

import { m } from "framer-motion";
import { ButtonLink } from "@/components/ui/Button";
import { SectionLabel } from "@/components/ui/Typography";
import { HeroWave } from "@/components/visuals/HeroWave";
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
      <HeroWave />
      <div className="shell pb-[106vw] pt-28 md:pb-[24vw] md:pt-32 lg:pb-[max(9rem,17svh)]">
        <m.div {...fadeUp(0.1)}>
          <SectionLabel>{hero.label}</SectionLabel>
        </m.div>
        {/* The headline rises but never fades, so it paints immediately. */}
        <div className="mt-6">
          <m.h1
            id="hero-heading"
            data-motion
            initial={{ y: 28 }}
            animate={{ y: 0 }}
            transition={{ duration: 1.4, ease }}
            className="max-w-[10.2em] text-[clamp(2.6rem,min(5.6vw,9svh),6.25rem)] font-medium leading-[1] tracking-[-0.045em]"
          >
            {hero.headline}
          </m.h1>
        </div>
        <div className="mt-7 max-w-[34rem]">
          <m.p
            {...fadeUp(0.3)}
            className="text-base leading-relaxed text-muted sm:text-lg"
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
