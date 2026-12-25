import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { cta } from "@/content";

const cards = [
  { id: "invitation", variant: "filled", ...cta.invitation },
  { id: "partner", variant: "outline", ...cta.partner },
] as const;

export function CallsToAction() {
  return (
    <section aria-label="Get involved" className="surface-foam py-20 lg:py-32">
      <div className="shell grid gap-5 lg:grid-cols-2">
        {cards.map((card, i) => (
          <Reveal key={card.id} delay={i * 0.1}>
            <Card
              id={card.id}
              className="flex flex-col items-start p-8 sm:p-12 lg:min-h-104"
            >
              <h2 className="text-[clamp(1.875rem,3.2vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em]">
                {card.title}
              </h2>
              <p className="mb-10 mt-5 max-w-[30rem] text-lg leading-relaxed text-muted">
                {card.body}
              </p>
              <ButtonLink
                href={card.button.href}
                variant={card.variant}
                className="mt-auto"
              >
                {card.button.label}
              </ButtonLink>
            </Card>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
