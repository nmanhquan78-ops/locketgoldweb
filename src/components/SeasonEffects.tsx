"use client";

/*
 * Multi-depth Seasonal Background Layers & Decorative Garlands
 * Snowfall mechanics adapted from CodeFronts Falling Snow (bga-25 MIT).
 */

import {
  FlowerLotus,
  Ghost,
  MoonStars,
  Play,
  Snowflake,
} from "@phosphor-icons/react";
import type { SeasonId } from "@/lib/season";

const GARLAND_BULB_POSITIONS = [
  4, 10, 16, 22, 28, 34, 40, 46, 52, 58, 64, 70, 76, 82, 88, 94,
] as const;

const CHRISTMAS_COLORS = ["#f5c43d", "#ef4444", "#38bdf8", "#22c55e"] as const;
const TET_COLORS = ["#fbbf24", "#f43f5e", "#f59e0b", "#fb7185"] as const;
const HALLOWEEN_COLORS = ["#fb923c", "#c084fc", "#facc15", "#f97316"] as const;

const FOREGROUND_FLAKES = [
  { x: "8%", dur: "11s", delay: "-2s", size: 8 },
  { x: "21%", dur: "14s", delay: "-6s", size: 6 },
  { x: "35%", dur: "10s", delay: "-3s", size: 9 },
  { x: "52%", dur: "13s", delay: "-8s", size: 7 },
  { x: "68%", dur: "15s", delay: "-1s", size: 10 },
  { x: "82%", dur: "12s", delay: "-5s", size: 8 },
  { x: "93%", dur: "13.5s", delay: "-9s", size: 7 },
] as const;

export function SeasonalBackdrop({ season }: { season: SeasonId }) {
  if (season === "normal") return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
    >
      {/* Multi-depth tiled backdrop layer */}
      {season === "christmas" && (
        <>
          <div className="season-snow-far absolute -inset-8 opacity-45" />
          <div className="season-snow-mid absolute -inset-8 opacity-65" />
          <div className="season-snow-near absolute -inset-8 opacity-80" />
          {FOREGROUND_FLAKES.map((flake) => (
            <span
              key={flake.x}
              style={{
                left: flake.x,
                width: flake.size,
                height: flake.size,
                ["--drop-dur" as string]: flake.dur,
                ["--drop-delay" as string]: flake.delay,
              }}
              className="season-drop-flake absolute -top-6 rounded-full bg-white/85 shadow-[0_0_10px_rgba(255,255,255,0.55)]"
            />
          ))}
        </>
      )}

      {season === "tet" && (
        <>
          <div
            className="absolute -left-24 top-16 h-[340px] w-[340px] rounded-full opacity-35 blur-[110px]"
            style={{ background: "rgba(244, 63, 94, 0.34)" }}
          />
          {FOREGROUND_FLAKES.map((flake, idx) => (
            <span
              key={flake.x}
              style={{
                left: flake.x,
                width: flake.size + 2,
                height: flake.size - 1,
                ["--drop-dur" as string]: flake.dur,
                ["--drop-delay" as string]: flake.delay,
              }}
              className={`season-drop-flake absolute -top-6 rounded-[60%_20%_60%_20%] ${
                idx % 2 === 0
                  ? "bg-[#fbbf24]/85 shadow-[0_0_10px_rgba(251,191,36,0.45)]"
                  : "bg-[#fb7185]/80 shadow-[0_0_10px_rgba(251,113,133,0.45)]"
              }`}
            />
          ))}
        </>
      )}

      {season === "halloween" && (
        <>
          <div
            className="absolute right-[-80px] top-20 h-[360px] w-[360px] rounded-full opacity-30 blur-[115px]"
            style={{ background: "rgba(251, 146, 60, 0.3)" }}
          />
          {FOREGROUND_FLAKES.slice(0, 5).map((flake, idx) => (
            <span
              key={flake.x}
              style={{
                left: flake.x,
                width: flake.size + 1,
                height: flake.size + 1,
                ["--drop-dur" as string]: flake.dur,
                ["--drop-delay" as string]: flake.delay,
              }}
              className={`season-drop-flake absolute -top-6 rounded-full blur-[0.5px] ${
                idx % 2 === 0
                  ? "bg-[#fb923c]/70 shadow-[0_0_12px_rgba(251,146,60,0.65)]"
                  : "bg-[#c084fc]/60 shadow-[0_0_12px_rgba(192,132,252,0.55)]"
              }`}
            />
          ))}
        </>
      )}
    </div>
  );
}

export function SeasonalNavbarGarland({ season }: { season: SeasonId }) {
  if (season === "normal") return null;

  const palette =
    season === "christmas"
      ? CHRISTMAS_COLORS
      : season === "tet"
        ? TET_COLORS
        : HALLOWEEN_COLORS;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-14 z-40 h-7 overflow-hidden"
    >
      <svg
        viewBox="0 0 1200 28"
        preserveAspectRatio="none"
        className="h-full w-full"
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

interface SeasonSwitcherProps {
  season: SeasonId;
  onChangeSeason: (season: SeasonId) => void;
  onReplayWelcome: () => void;
}

export function SeasonSwitcher({
  season,
  onChangeSeason,
  onReplayWelcome,
}: SeasonSwitcherProps) {
  const options: readonly {
    id: SeasonId;
    label: string;
    icon: typeof MoonStars;
  }[] = [
    { id: "normal", label: "Ngày thường", icon: MoonStars },
    { id: "tet", label: "Tết", icon: FlowerLotus },
    { id: "halloween", label: "Halloween", icon: Ghost },
    { id: "christmas", label: "Giáng Sinh", icon: Snowflake },
  ];

  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)]/85 p-1 backdrop-blur-md">
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = season === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChangeSeason(opt.id)}
            aria-label={`Chủ đề ${opt.label}`}
            aria-pressed={active}
            title={opt.label}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors cursor-pointer ${
              active
                ? "bg-[var(--accent)] text-[var(--accent-fg)]"
                : "text-[var(--fg-muted)] hover:text-[var(--fg)]"
            }`}
          >
            <Icon size={16} weight={active ? "fill" : "duotone"} />
          </button>
        );
      })}
      <span aria-hidden="true" className="mx-0.5 h-4 w-[1px] bg-[var(--border)]" />
      <button
        type="button"
        onClick={onReplayWelcome}
        aria-label="Xem lại hiệu ứng chào mừng"
        title="Xem lại chào mừng"
        className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--fg-muted)] transition-colors hover:bg-[var(--surface-raised)] hover:text-[var(--accent)] cursor-pointer"
      >
        <Play size={14} weight="fill" />
      </button>
    </div>
  );
}
