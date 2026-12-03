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
      <circle cx="25" cy="14" r="10" fill="#0B57D0" fillOpacity="0.35" />

      {/* Left ring (White — Buddy 1) */}
      <circle
        cx="15.5"
        cy="20.5"
        r="7.2"
        stroke="#FFFFFF"
        strokeWidth="3.2"
      />

      {/* Right ring (Orchid Pink — Buddy 2, moving in tandem) */}
      <circle
        cx="24.5"
        cy="19.5"
        r="7.2"
        stroke="#FFA8F0"
        strokeWidth="3.2"
      />

      {/* True interlocking over-arc so the two rings weave together */}
      <path
        d="M19.8 14.7A7.2 7.2 0 0 1 22.5 20.5"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />

      {/* Center tandem spark dot */}
      <circle cx="20" cy="20" r="1.7" fill="#9BB5FF" />
    </svg>
  );
}
