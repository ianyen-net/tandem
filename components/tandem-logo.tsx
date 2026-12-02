export function TandemMark({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="9"
        cy="12"
        r="5.5"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <circle
        cx="15"
        cy="12"
        r="5.5"
        stroke="currentColor"
        strokeWidth="2.2"
      />
    </svg>
  );
}
