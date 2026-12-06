"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { detectCurrentSeason, type SeasonId } from "@/lib/season";

interface LocketHeroShowcaseProps {
  season: SeasonId;
}

const BASE_TILT = { rotateX: 6, rotateY: -12, rotateZ: -2.5 };

export function LocketHeroShowcase({ season }: LocketHeroShowcaseProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const initialSeasonRef = useRef<SeasonId>(
    typeof window !== "undefined"
      ? ((new URLSearchParams(window.location.search).get("season") as SeasonId) ||
          detectCurrentSeason())
      : season
  );
  const [tilt, setTilt] = useState(BASE_TILT);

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

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      setTilt({
        rotateX: BASE_TILT.rotateX - ny * 7,
        rotateY: BASE_TILT.rotateY + nx * 10,
        rotateZ: BASE_TILT.rotateZ + nx * 1.6,
      });
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    setTilt(BASE_TILT);
  }, []);

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto flex w-full max-w-[440px] flex-col items-center justify-center bg-transparent"
      style={{
        height: "clamp(550px, 71vh, 668px)",
        background: "transparent",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 bottom-10 top-14 rounded-full opacity-50 blur-[84px]"
        style={{
          background:
            season === "christmas"
              ? "radial-gradient(circle, rgba(245,196,61,0.34), rgba(220,38,38,0.16) 55%, transparent 75%)"
              : season === "tet"
                ? "radial-gradient(circle, rgba(245,196,61,0.36), rgba(239,68,68,0.16) 55%, transparent 75%)"
                : season === "halloween"
                  ? "radial-gradient(circle, rgba(249,115,22,0.32), rgba(168,85,247,0.18) 55%, transparent 75%)"
                  : "radial-gradient(circle, rgba(245,196,61,0.28), transparent 72%)",
        }}
      />
      <motion.div
        animate={{
          rotateX: tilt.rotateX,
          rotateY: tilt.rotateY,
          rotateZ: tilt.rotateZ,
        }}
        transition={{ type: "spring", stiffness: 210, damping: 24 }}
        style={{
          transformPerspective: 1100,
          transformStyle: "preserve-3d",
        }}
        className="relative z-10 h-full w-full drop-shadow-[0_32px_54px_rgba(0,0,0,0.68)] will-change-transform"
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
      </motion.div>
    </div>
  );
}
