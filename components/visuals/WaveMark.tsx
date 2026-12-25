/** The Groundswell mark: a curling wave over two swell lines. */
export function WaveMark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 21c7.500 0 7-14.500 16-14.500 5.500 0 9 3.700 9 7.700 0 3.300-2.400 5.300-5 5.300-2.300 0-4-1.600-4-3.600 0-1.600 1.200-2.800 2.700-2.800" />
      <path d="M3 26.500c4.300 0 4.300-2 8.700-2s4.300 2 8.600 2 4.400-2 8.700-2" />
    </svg>
  );
}
