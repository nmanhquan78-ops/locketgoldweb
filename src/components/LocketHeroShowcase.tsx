"use client";

/*
 * Interactive Dimensional iPhone Locket Widget Showcase
 * Incorporates Auto-Feature Progress Bars (LucianLabs #213 MIT) and
 * Spring Magnification App Dock (LucianLabs #208 / PinUI Magnify).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CrownSimple,
  Heart,
  Image as ImageIcon,
  Play,
  Sparkle,
} from "@phosphor-icons/react";
import {
  LocketLogoMark,
  SpotifyLogoMark,
  YouTubeNoAdMark,
} from "./BrandMarks";

interface LocketMoment {
  id: string;
  sender: string;
  time: string;
  caption: string;
  tag: string;
  backdrop: string;
  orbA: string;
  orbB: string;
  accentKind: "locket" | "spotify" | "youtube";
}

const LOCKET_MOMENTS: readonly LocketMoment[] = [
  {
    id: "gold-moment",
    sender: "@khang.ng",
    time: "Mới",
    caption: "Hoàng hôn hôm nay",
    tag: "Ảnh thư viện HD",
    backdrop:
      "radial-gradient(120% 95% at 22% 18%, rgba(255, 204, 84, 0.72) 0%, rgba(214, 114, 42, 0.52) 42%, rgba(18, 16, 22, 0.96) 100%)",
    orbA: "rgba(255, 225, 130, 0.55)",
    orbB: "rgba(245, 196, 61, 0.25)",
    accentKind: "locket",
  },
  {
    id: "spotify-moment",
    sender: "@trucly.05",
    time: "2p",
    caption: "Playlist đêm khuya",
    tag: "Tặng Spotify",
    backdrop:
      "radial-gradient(115% 95% at 78% 20%, rgba(29, 185, 84, 0.68) 0%, rgba(16, 78, 48, 0.56) 46%, rgba(11, 16, 15, 0.96) 100%)",
    orbA: "rgba(94, 240, 146, 0.45)",
    orbB: "rgba(29, 185, 84, 0.24)",
    accentKind: "spotify",
  },
  {
    id: "youtube-moment",
    sender: "@duytuan_",
    time: "5p",
    caption: "Phát nền khóa màn",
    tag: "YouTube No-Ad",
    backdrop:
      "radial-gradient(115% 95% at 50% 18%, rgba(245, 196, 61, 0.56) 0%, rgba(196, 56, 56, 0.44) 48%, rgba(14, 12, 16, 0.96) 100%)",
    orbA: "rgba(255, 122, 118, 0.42)",
    orbB: "rgba(245, 196, 61, 0.28)",
    accentKind: "youtube",
  },
] as const;

const CYCLE_MS = 4200;

export function LocketHeroShowcase() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const phoneRef = useRef<HTMLDivElement | null>(null);
  const floatLeftRef = useRef<HTMLDivElement | null>(null);
  const floatRightRef = useRef<HTMLDivElement | null>(null);
  const floatBottomRef = useRef<HTMLDivElement | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [hoveredDockIdx, setHoveredDockIdx] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [heartPulseKey, setHeartPulseKey] = useState(0);

  const motionRef = useRef({
    rx: 0,
    ry: 0,
    trx: 0,
    try: 0,
    px: 0,
    py: 0,
    tpx: 0,
    tpy: 0,
  });

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || paused) return;

    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % LOCKET_MOMENTS.length);
    }, CYCLE_MS);
    return () => clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

    let rafId = 0;

    const tick = () => {
      const m = motionRef.current;
      m.rx += (m.trx - m.rx) * 0.08;
      m.ry += (m.try - m.ry) * 0.08;
      m.px += (m.tpx - m.px) * 0.08;
      m.py += (m.tpy - m.py) * 0.08;

      if (phoneRef.current) {
        phoneRef.current.style.transform = `rotateX(${m.rx.toFixed(2)}deg) rotateY(${m.ry.toFixed(2)}deg)`;
      }
      if (floatLeftRef.current) {
        floatLeftRef.current.style.transform = `translate3d(${(m.px * -16).toFixed(1)}px, ${(m.py * -12).toFixed(1)}px, 0)`;
      }
      if (floatRightRef.current) {
        floatRightRef.current.style.transform = `translate3d(${(m.px * 18).toFixed(1)}px, ${(m.py * -14).toFixed(1)}px, 0)`;
      }
      if (floatBottomRef.current) {
        floatBottomRef.current.style.transform = `translate3d(${(m.px * 14).toFixed(1)}px, ${(m.py * 12).toFixed(1)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = Math.max(
        -1,
        Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2)
      );
      const ny = Math.max(
        -1,
        Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2)
      );

      motionRef.current.trx = -ny * 7.5;
      motionRef.current.try = nx * 9.5;
      motionRef.current.tpx = nx;
      motionRef.current.tpy = ny;
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    motionRef.current.trx = 0;
    motionRef.current.try = 0;
    motionRef.current.tpx = 0;
    motionRef.current.tpy = 0;
    setPaused(false);
  }, []);

  const handleCycleMoment = useCallback(() => {
    setActiveIdx((prev) => (prev + 1) % LOCKET_MOMENTS.length);
    setHeartPulseKey((k) => k + 1);
  }, []);

  const current = LOCKET_MOMENTS[activeIdx];

  return (
    <div
      ref={stageRef}
      data-dog-poi="hero-phone"
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={handlePointerLeave}
      className="pass-stage relative mx-auto flex w-full max-w-[460px] items-center justify-center py-4 sm:py-6 select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 rounded-full opacity-85 blur-3xl"
        style={{
          background:
            "radial-gradient(circle, rgba(245, 196, 61, 0.28) 0%, rgba(29, 185, 84, 0.12) 52%, transparent 74%)",
        }}
      />

      {/* Orbital Halo Ring (PinUI blocx/orbit-hero) */}
      <div
        aria-hidden="true"
        className="orbit-halo-ring pointer-events-none absolute h-[340px] w-[340px] sm:h-[388px] sm:w-[388px] rounded-full border border-[var(--accent-border)]/35"
        style={{
          background:
            "conic-gradient(from 0deg, transparent 0deg, rgba(245, 196, 61, 0.22) 60deg, transparent 140deg, rgba(29, 185, 84, 0.16) 240deg, transparent 320deg)",
          WebkitMaskImage:
            "radial-gradient(closest-side, transparent 96%, #000 97%, #000 100%)",
          maskImage:
            "radial-gradient(closest-side, transparent 96%, #000 97%, #000 100%)",
        }}
      />

      {/* Floating Top-Left Plane: Authentic Locket Gold App Icon */}
      <motion.div
        ref={floatLeftRef}
        initial={{ opacity: 0, x: -20, y: -10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.8, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none hidden xl:flex absolute -left-12 -top-1 z-20 items-center gap-2.5 rounded-[18px] border border-[var(--accent-border)] bg-[var(--surface-glass)] p-2 pr-3.5 backdrop-blur-[16px] shadow-[var(--shadow-card)] will-change-transform"
      >
        <div className="relative">
          <LocketLogoMark
            size={34}
            className="rounded-[10px] shadow-[0_8px_20px_-6px_rgba(245,196,61,0.6)]"
          />
          <span
            aria-hidden="true"
            className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-fg)]"
          >
            <CrownSimple size={9} weight="fill" />
          </span>
        </div>
        <div className="whitespace-nowrap">
          <p className="font-display text-[11px] font-bold text-[var(--fg)]">
            Locket Gold
          </p>
          <p className="font-mono-num text-[10px] text-[var(--accent)]">
            Huy hiệu vàng
          </p>
        </div>
      </motion.div>

      {/* Floating Right Plane: YouTube No-Ad PiP */}
      <motion.div
        ref={floatRightRef}
        initial={{ opacity: 0, x: 20, y: -8 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.8, delay: 0.58, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none hidden xl:flex absolute -right-5 top-[58%] -translate-y-1/2 z-20 items-center gap-2 rounded-[16px] border border-[var(--border-strong)] bg-[var(--surface-glass)] p-2 pr-3 backdrop-blur-[16px] shadow-[var(--shadow-card)] will-change-transform"
      >
        <YouTubeNoAdMark size={28} />
        <div className="whitespace-nowrap">
          <p className="font-display text-[11px] font-bold text-[var(--fg)]">
            YouTube No-Ad
          </p>
          <p className="font-mono-num text-[10px] text-[var(--fg-muted)]">
            Phát nền tắt màn
          </p>
        </div>
      </motion.div>

      {/* Floating Bottom-Left Plane: Spotify Mini Player */}
      <motion.div
        ref={floatBottomRef}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none hidden xl:flex absolute -left-8 bottom-2 z-20 items-center gap-2.5 rounded-[18px] border border-[var(--spotify-border)] bg-[var(--surface-glass)] p-2 pr-3.5 backdrop-blur-[16px] shadow-[var(--shadow-card)] will-change-transform"
      >
        <SpotifyLogoMark size={30} />
        <div className="min-w-0 whitespace-nowrap">
          <p className="font-display text-[11px] font-bold text-[var(--fg)]">
            Spotify Premium
          </p>
          <div className="mt-1 flex items-center gap-2">
            <span className="eq-bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="font-mono-num text-[10px] text-[var(--spotify)]">
              FREE trong hồ sơ DNS
            </span>
          </div>
        </div>
      </motion.div>

      {/* Center Plane: Machined Titanium iPhone + Live Locket Gold Widget */}
      <div
        ref={phoneRef}
        className="pass-3d relative z-10 w-[274px] sm:w-[286px] rounded-[46px] p-[7px] border border-[var(--border-strong)] bg-gradient-to-b from-white/[0.14] via-white/[0.04] to-white/[0.08] shadow-[0_36px_90px_-24px_rgba(0,0,0,0.92),0_0_64px_-22px_rgba(245,196,61,0.28)]"
      >
        <div className="relative overflow-hidden rounded-[40px] bg-[#0A0A0E] px-4 pb-5 pt-3.5">
          {/* Top Status + Dynamic Island with Live Equalizer */}
          <div className="flex items-center justify-between px-1.5">
            <span className="font-mono-num text-[11px] font-semibold text-[var(--fg)]/80">
              09:41
            </span>
            <div className="flex h-6 items-center gap-2 rounded-full bg-black px-3 ring-1 ring-white/10">
              <SpotifyLogoMark size={13} />
              <span className="eq-bars eq-bars-sm" aria-hidden="true">
                <span />
                <span />
                <span />
              </span>
            </div>
            <span className="font-mono-num text-[10px] font-semibold text-[var(--accent)]">
              5G
            </span>
          </div>

          {/* Interactive Locket Gold Home Screen Widget + Auto-Progress Bars */}
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2 px-1 pb-2">
              <span className="inline-flex items-center gap-1.5 font-mono-num text-[10px] uppercase tracking-[0.14em] text-[var(--accent)]">
                <CrownSimple size={12} weight="fill" />
                Locket Widget
              </span>

              {/* Auto-advancing 3-segment progress bar (LucianLabs #213, zero numeric counter) */}
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {LOCKET_MOMENTS.map((m, idx) => (
                  <span
                    key={m.id}
                    className="relative h-1 w-6 overflow-hidden rounded-full bg-white/15"
                  >
                    {idx < activeIdx && (
                      <span className="absolute inset-0 bg-[var(--accent)]" />
                    )}
                    {idx === activeIdx && (
                      <motion.span
                        key={`${m.id}-${paused ? "p" : "r"}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: paused ? 0.55 : 1 }}
                        transition={{
                          duration: paused ? 0.2 : CYCLE_MS / 1000,
                          ease: "linear",
                        }}
                        className="absolute inset-0 origin-left bg-[var(--accent)]"
                      />
                    )}
                  </span>
                ))}
              </div>
            </div>

            <div
              onClick={handleCycleMoment}
              className="group relative block w-full overflow-hidden rounded-[28px] p-[2px] text-left cursor-pointer"
              style={{
                background:
                  "linear-gradient(135deg, rgba(255,225,125,0.78) 0%, rgba(245,196,61,0.28) 45%, rgba(255,255,255,0.12) 100%)",
              }}
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-[26px] bg-[var(--surface)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, scale: 1.07, filter: "blur(6px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, scale: 0.95, filter: "blur(4px)" }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                    style={{ background: current.backdrop }}
                  >
                    <div
                      aria-hidden="true"
                      className="absolute -right-8 -top-8 h-36 w-36 rounded-full blur-2xl"
                      style={{ background: current.orbA }}
                    />
                    <div
                      aria-hidden="true"
                      className="absolute -bottom-10 -left-8 h-40 w-40 rounded-full blur-2xl"
                      style={{ background: current.orbB }}
                    />

                    <div aria-hidden="true" className="foil-sweep" />

                    <div className="absolute inset-0 flex flex-col items-center justify-center p-5">
                      <motion.div
                        initial={{ scale: 0.86, y: 8 }}
                        animate={{ scale: 1, y: 0 }}
                        transition={{
                          type: "spring",
                          stiffness: 340,
                          damping: 22,
                        }}
                        className="relative flex h-20 w-20 items-center justify-center rounded-[24px] bg-black/35 ring-1 ring-white/20 backdrop-blur-md shadow-[0_18px_40px_-12px_rgba(0,0,0,0.7)]"
                      >
                        {current.accentKind === "locket" ? (
                          <LocketLogoMark size={52} />
                        ) : current.accentKind === "spotify" ? (
                          <SpotifyLogoMark size={50} />
                        ) : (
                          <YouTubeNoAdMark size={52} />
                        )}
                      </motion.div>

                      <span className="mt-3.5 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 bg-black/45 px-3 py-1 font-mono-num text-[10px] font-semibold tracking-[0.06em] text-white backdrop-blur-md">
                        {current.accentKind === "locket" ? (
                          <ImageIcon
                            size={12}
                            weight="fill"
                            className="text-[var(--accent)]"
                          />
                        ) : current.accentKind === "spotify" ? (
                          <Sparkle
                            size={12}
                            weight="fill"
                            className="text-[var(--spotify)]"
                          />
                        ) : (
                          <Play
                            size={12}
                            weight="fill"
                            className="text-[var(--accent)]"
                          />
                        )}
                        {current.tag}
                      </span>
                    </div>

                    <div className="absolute inset-x-3 top-3 flex items-center justify-between gap-2">
                      <div className="inline-flex min-w-0 max-w-[calc(100%-64px)] items-center gap-1.5 whitespace-nowrap rounded-full bg-black/50 px-2.5 py-1 text-[10px] sm:text-[11px] font-medium text-white backdrop-blur-md">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span className="truncate">{current.sender}</span>
                        <span className="shrink-0 whitespace-nowrap text-white/60">
                          · {current.time}
                        </span>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--accent)] px-2 py-0.5 font-mono-num text-[9px] font-bold uppercase tracking-[0.08em] text-[var(--accent-fg)]">
                        <CrownSimple size={10} weight="fill" />
                        Gold
                      </span>
                    </div>

                    <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 rounded-full bg-black/55 px-3.5 py-2 backdrop-blur-md ring-1 ring-white/12">
                      <span className="truncate text-xs font-medium text-white">
                        {current.caption}
                      </span>
                      <motion.span
                        key={heartPulseKey}
                        initial={{ scale: 0.7 }}
                        animate={{ scale: [1.3, 1] }}
                        transition={{ duration: 0.35 }}
                        className="shrink-0 text-[var(--accent)]"
                      >
                        <Heart size={14} weight="fill" />
                      </motion.span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Interactive Magnify iOS App Dock (LucianLabs #208 / PinUI Magnify) */}
          <div
            onMouseLeave={() => setHoveredDockIdx(null)}
            className="mt-4 grid grid-cols-3 gap-2.5 rounded-[24px] border border-white/[0.08] bg-white/[0.03] p-2.5"
          >
            {[
              { idx: 0, label: "Locket", icon: <LocketLogoMark size={34} /> },
              { idx: 1, label: "Spotify", icon: <SpotifyLogoMark size={34} /> },
              { idx: 2, label: "YouTube", icon: <YouTubeNoAdMark size={34} /> },
            ].map((app) => {
              const selected = activeIdx === app.idx;
              const dist =
                hoveredDockIdx === null ? 99 : Math.abs(hoveredDockIdx - app.idx);
              const scale = dist === 0 ? 1.16 : dist === 1 ? 1.05 : 1;

              return (
                <motion.button
                  key={app.label}
                  type="button"
                  animate={{ scale, y: dist === 0 ? -4 : 0 }}
                  transition={{ type: "spring", stiffness: 420, damping: 24 }}
                  onMouseEnter={() => setHoveredDockIdx(app.idx)}
                  onClick={() => setActiveIdx(app.idx)}
                  aria-label={`Xem ${app.label}`}
                  className={`flex flex-col items-center gap-1.5 rounded-[16px] py-2 transition-colors duration-200 cursor-pointer ${
                    selected
                      ? "bg-white/[0.09] ring-1 ring-[var(--accent-border)]"
                      : "hover:bg-white/[0.05]"
                  }`}
                >
                  {app.icon}
                  <span
                    className={`font-mono-num text-[10px] ${
                      selected
                        ? "text-[var(--fg)] font-semibold"
                        : "text-[var(--fg-muted)]"
                    }`}
                  >
                    {app.label}
                  </span>
                </motion.button>
              );
            })}
          </div>

          <div
            aria-hidden="true"
            className="mx-auto mt-3.5 h-1 w-24 rounded-full bg-white/25"
          />
        </div>
      </div>
    </div>
  );
}
