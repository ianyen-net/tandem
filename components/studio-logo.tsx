export const STUDIO_LOGO_MAP: Record<string, { src: string; bg: string }> = {
  aarmy: { src: "/studios/aarmy.svg", bg: "bg-[#111111]" },
  "[solidcore]": { src: "/studios/solidcore.png", bg: "bg-[#0B1C2D]" },
  "solidcore-soho": { src: "/studios/solidcore.png", bg: "bg-[#0B1C2D]" },
  "rumble boxing": { src: "/studios/rumble.svg", bg: "bg-[#111111]" },
  "rumble-noho": { src: "/studios/rumble.svg", bg: "bg-[#111111]" },
  "forma pilates": { src: "/studios/forma.png", bg: "bg-[#FAF8F4]" },
  "forma-soho": { src: "/studios/forma.png", bg: "bg-[#FAF8F4]" },
  "y7 studio": { src: "/studios/y7.png", bg: "bg-[#111111]" },
  "y7-soho": { src: "/studios/y7.png", bg: "bg-[#111111]" },
  "barry's": { src: "/studios/barrys.png", bg: "bg-[#111111]" },
  "barrys-noho": { src: "/studios/barrys.png", bg: "bg-[#111111]" },
};

export function StudioLogo({
  studioName,
  size = "md",
  className = "",
}: {
  studioName: string;
  size?: "xs" | "sm" | "md";
  className?: string;
}) {
  const key = studioName.trim().toLowerCase();
  const entry = STUDIO_LOGO_MAP[key];

  const sizeClass = {
    xs: "h-5 w-5 p-0.5",
    sm: "h-7 w-7 p-1",
    md: "h-10 w-10 p-1.5",
  }[size];

  if (!entry) {
    const initial = studioName.replace(/^\[/, "").charAt(0).toUpperCase() || "S";
    return (
      <span
        className={`inline-flex shrink-0 items-center justify-center rounded-full bg-primary text-on-primary font-display text-xs font-semibold ${sizeClass} ${className}`}
      >
        {initial}
      </span>
    );
  }

  return (
    <span
      title={studioName}
      className={`inline-flex shrink-0 items-center justify-center rounded-full overflow-hidden border border-outline-variant/70 ${entry.bg} ${sizeClass} ${className}`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={entry.src}
        alt={`${studioName} logo`}
        className="h-full w-full object-contain"
      />
    </span>
  );
}
