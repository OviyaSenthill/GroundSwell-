import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading, SectionLabel } from "@/components/ui/Typography";
import { format } from "@/content";

export function Format() {
  return (
    <section
      id="format"
      aria-labelledby="format-heading"
      className="surface-sand py-20 lg:py-32"
    >
      <div className="shell">
        <Reveal>
          <SectionLabel>{format.label}</SectionLabel>
          <SectionHeading id="format-heading">{format.heading}</SectionHeading>
        </Reveal>
        <ol className="mt-12 border-b border-line lg:mt-20">
          {format.items.map((item, i) => (
            <Reveal as="li" key={item.title} delay={i * 0.08}>
              <div className="group grid gap-x-8 gap-y-4 border-t border-line py-9 transition-colors duration-700 hover:border-accent md:grid-cols-[5rem_1fr_1fr] md:py-12 lg:grid-cols-[8rem_1fr_1fr]">
                <span
                  aria-hidden="true"
                  className="font-display text-lg tabular-nums text-accent md:pt-1.5"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-2xl font-medium leading-tight tracking-[-0.02em] transition-transform duration-700 ease-swell md:group-hover:translate-x-2 lg:text-[2rem]">
                  {item.title}
                </h3>
                <p className="max-w-[34rem] text-lg leading-relaxed text-muted">
                  {item.body}
                </p>
              </div>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
