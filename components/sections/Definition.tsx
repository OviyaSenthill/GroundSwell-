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
      <div className="shell relative -mt-5 md:-mt-[3.5vw]">
        <Reveal className="mx-auto max-w-[38rem]">
          <p className="flex flex-wrap gap-x-3 text-lg text-muted">
            <span>{definition.syllables}</span>
            <span>{definition.pronunciation}</span>
          </p>
          <p className="mt-3 text-lg italic text-accent">{definition.partOfSpeech}</p>
          <ol className="mt-3 list-decimal space-y-4 pl-6 text-lg leading-normal marker:text-accent">
            {definition.senses.map((sense) => (
              <li key={sense.meaning} className="pl-2">
                {sense.meaning}
                <span className="mt-0.5 block text-base text-muted">
                  “{sense.example}”
                </span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}
