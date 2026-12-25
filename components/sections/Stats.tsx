import { CountUp } from "@/components/ui/CountUp";
import { Reveal } from "@/components/ui/Reveal";
import { stats } from "@/content";

export function Stats() {
  return (
    <section aria-label="At a glance" className="bg-panel py-10 sm:py-14">
      <Reveal className="shell">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse gap-3">
              <dt className="text-base text-mist sm:text-lg">{stat.label}</dt>
              <dd className="font-display text-[clamp(3.5rem,7vw,6rem)] font-medium leading-none tracking-[-0.05em]">
                <CountUp value={stat.value} prefix={stat.prefix} />
              </dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}
