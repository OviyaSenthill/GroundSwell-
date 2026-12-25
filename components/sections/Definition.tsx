import { Reveal } from "@/components/ui/Reveal";
import { Wordmark } from "@/components/ui/Wordmark";
import { definition } from "@/content";

/** The name as a dictionary entry, just below the hero's waterline. */
export function Definition() {
  return (
    <section
      aria-labelledby="definition-heading"
      className="surface-deep pb-16 pt-14 lg:pb-24 lg:pt-20"
    >
      <div className="shell">
        <Wordmark id="definition-heading">{definition.word}</Wordmark>
        <Reveal
          delay={0.2}
          className="mt-8 grid gap-8 border-t border-line pt-7 md:grid-cols-[1fr_2fr] lg:mt-10 lg:gap-16"
        >
          <p className="text-base text-muted sm:text-lg">
            {definition.pronunciation}
            <span className="ml-4 text-accent">{definition.partOfSpeech}</span>
          </p>
          <ol className="grid gap-6 sm:grid-cols-2 sm:gap-10">
            {definition.senses.map((sense, i) => (
              <li key={sense} className="flex gap-4 text-lg leading-relaxed">
                <span aria-hidden="true" className="tabular-nums text-accent">
                  {i + 1}
                </span>
                {sense}
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
