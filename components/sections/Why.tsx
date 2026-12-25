import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading, SectionLabel } from "@/components/ui/Typography";
import { why } from "@/content";

export function Why() {
  return (
    <section id="why" aria-labelledby="why-heading" className="surface-foam py-20 lg:py-32">
      <div className="shell grid gap-10 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <SectionLabel>{why.label}</SectionLabel>
          <SectionHeading id="why-heading">{why.heading}</SectionHeading>
        </Reveal>
        <Reveal
          delay={0.12}
          className="space-y-7 text-lg leading-[1.7] text-muted lg:pt-10 lg:text-xl lg:leading-[1.7]"
        >
          {why.body.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
