import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading, SectionLabel } from "@/components/ui/Typography";
import { Ripples } from "@/components/visuals/Ripples";
import { everyYear } from "@/content";

export function EveryYear() {
  return (
    <section
      id="every-year"
      aria-labelledby="every-year-heading"
      className="surface-deep py-16 lg:py-24"
    >
      <div className="shell grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <Ripples rings={everyYear.rings} />
        <Reveal className="max-lg:order-first">
          <SectionLabel>{everyYear.label}</SectionLabel>
          <SectionHeading id="every-year-heading">
            {everyYear.heading}
          </SectionHeading>
          <p className="mt-7 max-w-[36rem] text-lg leading-[1.7] text-muted lg:text-xl lg:leading-[1.7]">
            {everyYear.body}
          </p>
        </Reveal>
      </div>
    </section>
  );
}
