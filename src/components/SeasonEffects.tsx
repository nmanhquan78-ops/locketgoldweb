"use client";

import type { SeasonId } from "@/lib/season";

const SNOW_PARTICLES = [
  { left: "6%", dur: "11s", delay: "-1.2s", size: 12 },
  { left: "14%", dur: "14s", delay: "-4.8s", size: 10 },
  { left: "23%", dur: "12.5s", delay: "-7.1s", size: 14 },
  { left: "34%", dur: "15.5s", delay: "-2.3s", size: 11 },
  { left: "47%", dur: "13s", delay: "-6.4s", size: 13 },
  { left: "58%", dur: "11.5s", delay: "-0.7s", size: 10 },
  { left: "69%", dur: "14.5s", delay: "-8.2s", size: 14 },
  { left: "80%", dur: "12s", delay: "-3.5s", size: 11 },
  { left: "91%", dur: "13.8s", delay: "-5.9s", size: 12 },
] as const;

const GARLAND_BULB_POSITIONS = [
  6, 13, 21, 29, 37, 45, 53, 61, 69, 77, 85, 93,
] as const;

const GARLAND_COLORS: Record<Exclude<SeasonId, "normal">, readonly string[]> = {
  christmas: ["#EF4444", "#F5C43D", "#22C55E", "#F59E0B"],
  tet: ["#EF4444", "#F5C43D", "#FB7185", "#FACC15"],
  halloween: ["#F97316", "#A855F7", "#FACC15", "#EA580C"],
};

function SeasonalParticleShape({
  season,
  size,
}: {
  season: Exclude<SeasonId, "normal">;
  size: number;
}) {
  if (season === "tet") {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
        <circle cx="8" cy="4.2" r="3" fill="#FACC15" opacity="0.88" />
        <circle cx="11.6" cy="7.2" r="3" fill="#FDE047" opacity="0.82" />
        <circle cx="10.2" cy="11.4" r="3" fill="#FACC15" opacity="0.88" />
        <circle cx="5.8" cy="11.4" r="3" fill="#FDE047" opacity="0.82" />
        <circle cx="4.4" cy="7.2" r="3" fill="#FACC15" opacity="0.88" />
        <circle cx="8" cy="8" r="1.8" fill="#DC2626" />
      </svg>
    );
  }

  if (season === "halloween") {
    return (
      <svg width={size + 4} height={size} viewBox="0 0 20 14" aria-hidden="true">
        <path
          d="M10 6 C7 1, 2 2, 0 7 C3 7, 5 9, 6 12 C8 10, 9 10, 10 11 C11 10, 12 10, 14 12 C15 9, 17 7, 20 7 C18 2, 13 1, 10 6 Z"
          fill="#FB923C"
          opacity="0.72"
        />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M8 1 L8 15 M1 8 L15 8 M3 3 L13 13 M13 3 L3 13"
        stroke="rgba(255,255,255,0.82)"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function SeasonalBackdrop({ season }: { season: SeasonId }) {
  if (season === "normal") return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      <div className="season-snow-far absolute inset-0 opacity-75" />
      <div className="season-snow-mid absolute inset-0 opacity-60" />
      <div className="season-snow-near hidden sm:block absolute inset-0 opacity-50" />

      {SNOW_PARTICLES.map((p, idx) => (
        <span
          key={idx}
          style={{
            left: p.left,
            ["--drop-dur" as string]: p.dur,
            ["--drop-delay" as string]: p.delay,
          }}
          className="season-drop-flake absolute -top-6 select-none"
        >
          <SeasonalParticleShape season={season} size={p.size} />
        </span>
      ))}
    </div>
  );
}

export function SeasonalNavbarGarland({ season }: { season: SeasonId }) {
  if (season === "normal") return null;
  const palette = GARLAND_COLORS[season];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-full h-5 overflow-hidden"
    >
      <svg
        viewBox="0 0 1200 22"
        preserveAspectRatio="none"
        className="h-full w-full opacity-55"
      >
        <path
          d="M0,4 Q75,20 150,6 T300,6 T450,6 T600,6 T750,6 T900,6 T1050,6 T1200,6"
          fill="none"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="1.4"
        />
      </svg>

      {GARLAND_BULB_POSITIONS.map((leftPct, idx) => {
        const color = palette[idx % palette.length];
        const yOffset = idx % 2 === 0 ? 11 : 16;
        return (
          <span
            key={leftPct}
            style={{
              left: `${leftPct}%`,
              top: `${yOffset}px`,
              backgroundColor: color,
              boxShadow: `0 0 10px ${color}`,
              ["--bulb-delay" as string]: `${(idx % 5) * 0.32}s`,
            }}
            className="garland-bulb absolute h-2.5 w-2 rounded-full"
          />
        );
      })}
    </div>
  );
}
