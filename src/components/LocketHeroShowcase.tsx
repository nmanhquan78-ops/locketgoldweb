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
    const startedAt = performance.now();

    const onWindowPointerMove = (e: PointerEvent) => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const nx = Math.max(-1, Math.min(1, (e.clientX - cx) / Math.max(rect.width * 1.15, 280)));
      const ny = Math.max(-1, Math.min(1, (e.clientY - cy) / Math.max(rect.height * 1.15, 320)));
      // WHY: Global pointer tracking keeps 3D tilt silky even when cursor enters the iframe.
      motionRef.current.trx = 5.5 - ny * 7.5;
      motionRef.current.try = -10.5 + nx * 11;
      motionRef.current.trz = -2 + nx * 1.8;
      motionRef.current.tpx = nx * 0.65;
      motionRef.current.tpy = ny * 0.65;
    };

    const onWindowPointerLeave = () => {
      motionRef.current.trx = 5.5;
      motionRef.current.try = -11;
      motionRef.current.trz = -2.2;
      motionRef.current.tpx = 0;
      motionRef.current.tpy = 0;
    };

    window.addEventListener("pointermove", onWindowPointerMove, { passive: true });
    document.addEventListener("mouseleave", onWindowPointerLeave);

    let inView = true;
    const stopLoop = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      if (!inView || document.hidden) {
        rafId = 0;
        return;
      }
      const m = motionRef.current;
      const t = (now - startedAt) * 0.0012;
      const floatY = Math.sin(t) * 5;
      const breathRx = Math.cos(t * 0.85) * 0.9;

      m.rx += (m.trx - m.rx) * 0.055;
      m.ry += (m.try - m.ry) * 0.055;
      m.rz += (m.trz - m.rz) * 0.055;
      m.px += (m.tpx - m.px) * 0.05;
      m.py += (m.tpy - m.py) * 0.05;

      if (phoneRef.current) {
        phoneRef.current.style.transform = `translate3d(0, ${floatY.toFixed(2)}px, 0) perspective(1150px) rotateX(${(m.rx + breathRx).toFixed(2)}deg) rotateY(${m.ry.toFixed(2)}deg) rotateZ(${m.rz.toFixed(2)}deg)`;
      }
      if (floatBottomRef.current) {
        floatBottomRef.current.style.transform = `translate3d(${(m.px * -10).toFixed(2)}px, ${(m.py * 12 + floatY * 0.45).toFixed(2)}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && inView && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
        if (inView) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    if (stageRef.current) observer.observe(stageRef.current);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    startLoop();
    return () => {
      stopLoop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onWindowPointerMove);
      document.removeEventListener("mouseleave", onWindowPointerLeave);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      data-hero-phone="true"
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
        className="pointer-events-none absolute h-[380px] w-[380px] rounded-full"
        style={{
          background:
            season === "christmas"
              ? "radial-gradient(circle, rgba(245, 196, 61, 0.22) 0%, rgba(220, 38, 38, 0.1) 46%, transparent 72%)"
              : "radial-gradient(circle, rgba(245, 196, 61, 0.2) 0%, rgba(29, 185, 84, 0.06) 46%, transparent 70%)",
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
        className="pointer-events-none hidden sm:flex absolute -left-4 lg:-left-10 bottom-14 z-30 items-center gap-2.5 rounded-[18px] border border-[var(--spotify-border)] bg-[var(--surface-glass)] p-2 pr-3.5 sm:backdrop-blur-[8px] shadow-[var(--shadow-card)] will-change-transform"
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
