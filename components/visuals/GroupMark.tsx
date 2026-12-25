import type { ReactNode } from "react";

/** One mark per group, matching the dots drawn by RoomField. */
const marks: ReactNode[] = [
  <circle key="0" cx="10" cy="10" r="6" className="fill-deep" />,
  <circle key="1" cx="10" cy="10" r="6" className="fill-foam stroke-ink" strokeWidth="2" />,
  <circle key="2" cx="10" cy="10" r="6" className="fill-lagoon" />,
  <circle key="3" cx="10" cy="10" r="6" className="fill-foam stroke-accent" strokeWidth="2" />,
  <g key="4">
    <circle cx="10" cy="10" r="7.5" className="fill-foam stroke-ink" strokeWidth="1.5" />
    <circle cx="10" cy="10" r="3" className="fill-ink" />
  </g>,
];

export function GroupMark({
  group,
  className = "",
}: {
  group: number;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      {marks[group % marks.length]}
    </svg>
  );
}
