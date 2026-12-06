"use client";

import { useCallback, useEffect, useRef } from "react";
import { motion } from "motion/react";
import type { SeasonId } from "@/lib/season";
import { SpotifyLogoMark } from "./BrandMarks";

interface LocketHeroShowcaseProps {
  season: SeasonId;
}

export function LocketHeroShowcase({ season }: LocketHeroShowcaseProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const phoneRef = useRef<HTMLDivElement | null>(null);
  const floatBottomRef = useRef<HTMLDivElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const initialSeasonRef = useRef<SeasonId>(
    typeof window !== "undefined"
      ? ((new URLSearchParams(window.location.search).get("season") as SeasonId) ||
          season)
      : season
  );

  const motionRef = useRef({
    rx: 6,
    ry: -12,
    rz: -2.5,
    trx: 6,
    try: -12,
    trz: -2.5,
    px: 0,
    py: 0,
    tpx: 0,
    tpy: 0,
  });

  const syncIframeAppearance = useCallback((activeSeason: SeasonId) => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    // WHY: Chromium paints an opaque white iframe surface if parent and iframe color-scheme diverge.
    try {
      const doc = iframe.contentDocument;
      if (doc?.documentElement) {
        doc.documentElement.classList.add("ff-embed-phone");
        doc.documentElement.style.colorScheme = "dark";
        doc.documentElement.style.background = "transparent";
        doc.documentElement.style.backgroundColor = "transparent";
        if (doc.body) {
          doc.body.style.background = "transparent";
          doc.body.style.backgroundColor = "transparent";
        }
      }
    } catch {
      return;
    }
    try {
      iframe.contentWindow?.postMessage(
        { type: "fforum:theme", theme: "dark" },
        window.location.origin
      );
      iframe.contentWindow?.postMessage(
        { type: "locket:season", season: activeSeason },
        window.location.origin
      );
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    syncIframeAppearance(season);
  }, [season, syncIframeAppearance]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      if (phoneRef.current) {
        phoneRef.current.style.transform =
          "perspective(1100px) rotateX(6deg) rotateY(-12deg) rotateZ(-2.5deg)";
      }
      return;
    }

    let rafId = 0;

    const tick = () => {
      const m = motionRef.current;
      m.rx += (m.trx - m.rx) * 0.1;
      m.ry += (m.try - m.ry) * 0.1;
      m.rz += (m.trz - m.rz) * 0.1;
      m.px += (m.tpx - m.px) * 0.08;
      m.py += (m.tpy - m.py) * 0.08;

      if (phoneRef.current) {
        phoneRef.current.style.transform = `perspective(1100px) rotateX(${m.rx.toFixed(2)}deg) rotateY(${m.ry.toFixed(2)}deg) rotateZ(${m.rz.toFixed(2)}deg)`;
      }
      if (floatBottomRef.current) {
        floatBottomRef.current.style.transform = `translate3d(${(m.px * -12).toFixed(2)}px, ${(m.py * 16).toFixed(2)}px, 0)`;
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
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      // WHY: Smoothly tilts tilted iPhone toward pointer while maintaining depth parallax.
      motionRef.current.trx = 6 + -ny * 10;
      motionRef.current.try = -8 + nx * 16;
      motionRef.current.trz = -2 + nx * 2.5;
      motionRef.current.tpx = nx;
      motionRef.current.tpy = ny;
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    motionRef.current.trx = 6;
    motionRef.current.try = -12;
    motionRef.current.trz = -2.5;
    motionRef.current.tpx = 0;
    motionRef.current.tpy = 0;
  }, []);

  return (
    <div
      ref={stageRef}
      data-hero-phone="true"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="pass-stage relative mx-auto flex w-full max-w-[440px] flex-col items-center justify-center bg-transparent py-4 select-none"
      style={{
        height: "clamp(550px, 71vh, 668px)",
        background: "transparent",
      }}
    >
      <div
        aria-hidden="true"
        className="orbit-halo-ring pointer-events-none absolute h-[420px] w-[420px] rounded-full border border-dashed border-[rgba(245,196,61,0.34)]"
        style={{
          maskImage:
            "radial-gradient(circle, transparent 44%, rgba(0,0,0,0.95) 68%, transparent 94%)",
          WebkitMaskImage:
            "radial-gradient(circle, transparent 44%, rgba(0,0,0,0.95) 68%, transparent 94%)",
        }}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[320px] w-[320px] rounded-full blur-[86px]"
        style={{
          background:
            season === "christmas"
              ? "radial-gradient(circle, rgba(245, 196, 61, 0.28) 0%, rgba(220, 38, 38, 0.14) 52%, transparent 74%)"
              : "radial-gradient(circle, rgba(245, 196, 61, 0.24) 0%, rgba(29, 185, 84, 0.08) 54%, transparent 72%)",
        }}
      />

      <div
        ref={phoneRef}
        className="relative z-10 h-full w-full drop-shadow-[0_36px_62px_rgba(0,0,0,0.78)] will-change-transform"
        style={{
          transform:
            "perspective(1100px) rotateX(6deg) rotateY(-12deg) rotateZ(-2.5deg)",
        }}
      >
        <iframe
          ref={iframeRef}
          src={`/iphone18-simulator.html?embed=phone&theme=dark&season=${initialSeasonRef.current}`}
          title="iPhone 18 Pro — Locket Gold iOS 26 Simulator"
          className="block h-full w-full border-0 bg-transparent"
          style={{
            colorScheme: "dark",
            background: "transparent",
            backgroundColor: "transparent",
          }}
          onLoad={() => syncIframeAppearance(season)}
          loading="eager"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-4 inset-x-14 rounded-[42px]"
          style={{
            background:
              "linear-gradient(115deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.015) 34%, transparent 56%)",
          }}
        />
      </div>

      <motion.div
        ref={floatBottomRef}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.72, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none hidden sm:flex absolute -left-4 lg:-left-10 bottom-14 z-30 items-center gap-2.5 rounded-[18px] border border-[var(--spotify-border)] bg-[var(--surface-glass)] p-2 pr-3.5 backdrop-blur-[16px] shadow-[var(--shadow-card)] will-change-transform"
      >
        <SpotifyLogoMark size={28} />
        <div className="min-w-0 whitespace-nowrap">
          <p className="font-display text-[11px] font-bold text-[var(--fg)]">
            Spotify Premium
          </p>
          <div className="mt-0.5 flex items-center gap-2">
            <span className="eq-bars" aria-hidden="true">
              <span />
              <span />
              <span />
              <span />
            </span>
            <span className="font-mono-num text-[10px] font-semibold text-[var(--spotify)]">
              FREE trong hồ sơ DNS
            </span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
