"use client";

import { useState } from "react";
import { Card } from "@/components/ui/Card";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading, SectionLabel } from "@/components/ui/Typography";
import { GroupMark } from "@/components/visuals/GroupMark";
import { RoomField } from "@/components/visuals/RoomField";
import { room } from "@/content";

export function Room() {
  // Hovering a card picks out that group's dots in the visual.
  const [active, setActive] = useState<number | null>(null);

  return (
    <section
      id="room"
      aria-labelledby="room-heading"
      className="surface-tide py-20 lg:py-28"
    >
      <div className="shell">
        <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <Reveal>
            <SectionLabel>{room.label}</SectionLabel>
            <SectionHeading id="room-heading">{room.heading}</SectionHeading>
            <p className="mt-7 max-w-[32rem] text-lg leading-relaxed text-muted lg:text-xl">
              {room.subhead}
            </p>
          </Reveal>
          <RoomField active={active} />
        </div>
        <ul className="mt-12 grid gap-4 md:grid-cols-6 lg:mt-16 xl:grid-cols-5">
          {room.groups.map((group, i) => (
            <Reveal
              as="li"
              key={group.title}
              delay={i * 0.07}
              className={`${i < 3 ? "md:col-span-2" : "md:col-span-3"} xl:col-span-1`}
            >
              <Card
                className="flex flex-col p-7 xl:min-h-64"
                onPointerEnter={() => setActive(i)}
                onPointerLeave={() => setActive(null)}
              >
                <GroupMark group={i} className="size-5" />
                <h3 className="mt-6 text-xl font-medium tracking-[-0.015em] xl:mt-auto xl:pt-8">
                  {group.title}
                </h3>
                <p className="mt-3 leading-relaxed text-muted xl:min-h-26">
                  {group.body}
                </p>
              </Card>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
