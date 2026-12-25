/** The Groundswell mark: three swell lines, tallest in the middle. */
export function WaveMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 15c5 0 6-8 12-8s7 8 12 8" />
      <path d="M4 20c5 0 7-5 12-5s7 5 12 5" opacity=".75" />
      <path d="M4 25c5 0 7-2 12-2s7 2 12 2" opacity=".5" />
    </svg>
  );
}
