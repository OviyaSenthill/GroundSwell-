import { Reveal } from "@/components/ui/Reveal";
import { EntwinedWordmark } from "@/components/visuals/EntwinedWordmark";
import { definition } from "@/content";

/** The name as a dictionary entry, just below the hero's waterline. */
export function Definition() {
  return (
    <section
      aria-labelledby="definition-heading"
      className="surface-deep overflow-hidden pb-16 pt-6 lg:pb-20 lg:pt-8"
    >
      <h2 id="definition-heading" className="sr-only">
        {definition.word}
      </h2>
      <EntwinedWordmark className="h-[max(20.8vw,min(10.5rem,44vw))] w-full" />
      <div className="shell">
        <Reveal
          className="mt-6 grid gap-8 md:grid-cols-[1fr_2fr] lg:gap-16"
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
