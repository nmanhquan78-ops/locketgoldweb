"use client";

import type { SeasonId } from "@/lib/season";

const SNOW_PARTICLES = [
  { left: "8%", dur: "14s", delay: "-1.2s", size: 12 },
  { left: "22%", dur: "16s", delay: "-5.1s", size: 10 },
  { left: "38%", dur: "15s", delay: "-2.8s", size: 13 },
  { left: "56%", dur: "17s", delay: "-7.4s", size: 11 },
  { left: "74%", dur: "14.5s", delay: "-3.5s", size: 12 },
  { left: "90%", dur: "16.5s", delay: "-6.2s", size: 10 },
] as const;

const GARLAND_BULB_POSITIONS = [
  4, 10, 16, 22, 28, 34, 40, 46, 52, 58, 64, 70, 76, 82, 88, 94,
] as const;

const GARLAND_COLORS: Record<Exclude<SeasonId, "normal">, readonly string[]> = {
  christmas: ["#EF4444", "#F5C43D", "#22C55E", "#FBBF24"],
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
        d="M8 1 L8 15 M1 8 L15 8 M3.2 3.2 L12.8 12.8 M12.8 3.2 L3.2 12.8"
        stroke="rgba(255,255,255,0.62)"
        strokeWidth="1.25"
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
      className="pointer-events-none absolute inset-x-0 top-full h-7 overflow-hidden"
    >
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        className="h-full w-full opacity-75"
      >
        <path
          d="M0,2 Q75,22 150,5 T300,5 T450,5 T600,5 T750,5 T900,5 T1050,5 T1200,5"
          fill="none"
          stroke={season === "christmas" ? "rgba(34,197,94,0.38)" : "rgba(255,255,255,0.24)"}
          strokeWidth="2"
        />
        <path
          d="M0,3 Q75,23 150,6 T300,6 T450,6 T600,6 T750,6 T900,6 T1050,6 T1200,6"
          fill="none"
          stroke="rgba(255,255,255,0.2)"
          strokeWidth="1"
        />
      </svg>

      {GARLAND_BULB_POSITIONS.map((leftPct, idx) => {
        const color = palette[idx % palette.length];
        const yOffset = idx % 2 === 0 ? 11 : 17;
        return (
          <span
            key={leftPct}
            style={{
              left: `${leftPct}%`,
              top: `${yOffset}px`,
              backgroundColor: color,
              boxShadow: `0 0 12px ${color}, 0 0 4px ${color}`,
              ["--bulb-delay" as string]: `${(idx % 6) * 0.28}s`,
            }}
            className="garland-bulb absolute h-3 w-2 rounded-full"
          />
        );
      })}
    </div>
  );
}

export function SeasonalHeroOrnaments({ season }: { season: SeasonId }) {
  if (season !== "christmas") return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden rounded-[inherit]">
      <svg
        viewBox="0 0 160 120"
        className="absolute left-0 top-0 h-24 w-32 opacity-90 sm:h-28 sm:w-40"
        fill="none"
      >
        <path d="M-6,12 C28,16 56,10 94,4" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
        <path d="M8,14 C16,32 28,46 42,56" stroke="#166534" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M36,12 C48,26 62,36 78,40" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        <path d="M62,8 C72,18 86,24 102,24" stroke="#22C55E" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
        <line x1="36" y1="16" x2="36" y2="50" stroke="rgba(245,196,61,0.55)" strokeWidth="1.2" />
        <circle cx="36" cy="58" r="10" fill="url(#xmasRedBauble)" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <circle cx="33" cy="54" r="2.6" fill="rgba(255,255,255,0.45)" />
        <rect x="33" y="46" width="6" height="3.5" rx="1" fill="#F5C43D" />
        <line x1="74" y1="10" x2="74" y2="34" stroke="rgba(245,196,61,0.55)" strokeWidth="1.2" />
        <circle cx="74" cy="41" r="7.5" fill="url(#xmasGoldBauble)" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <circle cx="72" cy="38.5" r="2" fill="rgba(255,255,255,0.55)" />
        <circle cx="18" cy="22" r="3.2" fill="#EF4444" />
        <circle cx="24" cy="26" r="2.8" fill="#DC2626" />
        <circle cx="15" cy="28" r="2.6" fill="#EF4444" />
        <defs>
          <radialGradient id="xmasRedBauble" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="55%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </radialGradient>
          <radialGradient id="xmasGoldBauble" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </radialGradient>
        </defs>
      </svg>

      <svg
        viewBox="0 0 160 120"
        className="absolute right-0 top-0 h-24 w-32 -scale-x-100 opacity-90 sm:h-28 sm:w-40"
        fill="none"
      >
        <path d="M-6,12 C28,16 56,10 94,4" stroke="#15803D" strokeWidth="5" strokeLinecap="round" />
        <path d="M8,14 C16,32 28,46 42,56" stroke="#166534" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M36,12 C48,26 62,36 78,40" stroke="#15803D" strokeWidth="3" strokeLinecap="round" />
        <path d="M62,8 C72,18 86,24 102,24" stroke="#22C55E" strokeWidth="2.2" strokeLinecap="round" opacity="0.8" />
        <line x1="36" y1="16" x2="36" y2="46" stroke="rgba(245,196,61,0.55)" strokeWidth="1.2" />
        <circle cx="36" cy="54" r="9" fill="url(#xmasGoldBaubleR)" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
        <circle cx="33.5" cy="51" r="2.2" fill="rgba(255,255,255,0.5)" />
        <rect x="33" y="43" width="6" height="3.5" rx="1" fill="#FDE047" />
        <line x1="74" y1="10" x2="74" y2="34" stroke="rgba(245,196,61,0.55)" strokeWidth="1.2" />
        <circle cx="74" cy="41" r="7" fill="url(#xmasRedBaubleR)" stroke="rgba(255,255,255,0.22)" strokeWidth="1" />
        <circle cx="18" cy="22" r="3.2" fill="#EF4444" />
        <circle cx="24" cy="26" r="2.8" fill="#DC2626" />
        <defs>
          <radialGradient id="xmasRedBaubleR" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#F87171" />
            <stop offset="55%" stopColor="#DC2626" />
            <stop offset="100%" stopColor="#7F1D1D" />
          </radialGradient>
          <radialGradient id="xmasGoldBaubleR" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#92400E" />
          </radialGradient>
        </defs>
      </svg>
    </div>
  );
}
