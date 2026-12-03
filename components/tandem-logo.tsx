export function TandemMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      role="img"
      aria-label="Tandem"
      className={className}
    >
      {/* Midnight Navy rounded squircle emblem */}
      <rect x="2" y="2" width="36" height="36" rx="11" fill="#0C143D" />

      {/* Subtle kinetic accent glow */}
      <circle cx="25" cy="14" r="10" fill="#0B57D0" fillOpacity="0.3" />

      {/* Left ring: Kettlebell handle arch (White) */}
      <path
        d="M12.3 15.6C12.3 11.6 18.7 11.6 18.7 15.6"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
      />

      {/* Left ring: Kettlebell bell body (White, thin ring with subtle flat base) */}
      <path
        d="M11.6 27.6C9.8 26.3 8.7 24.3 8.7 21.9C8.7 18.1 11.7 15.1 15.5 15.1C19.3 15.1 22.3 18.1 22.3 21.9C22.3 24.3 21.2 26.3 19.4 27.6H11.6Z"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />

      {/* Right ring: Interlocking studio fitness ring (Orchid Pink, thin) */}
      <circle
        cx="24.5"
        cy="21.5"
        r="6.8"
        stroke="#FFA8F0"
        strokeWidth="1.9"
      />

      {/* True interlocking over-arc so kettlebell and ring weave together */}
      <path
        d="M19.9 16.7A6.8 6.8 0 0 1 22.3 21.9"
        stroke="#FFFFFF"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}
