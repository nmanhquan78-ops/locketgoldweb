"use client";

import { useCallback, useEffect, useRef } from "react";
import type { SeasonId } from "@/lib/season";

interface LocketHeroShowcaseProps {
  season: SeasonId;
}

export function LocketHeroShowcase({ season }: LocketHeroShowcaseProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const initialSeasonRef = useRef<SeasonId>(season);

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

  return (
    <div
      className="relative mx-auto flex w-full max-w-[440px] flex-col items-center justify-center bg-transparent"
      style={{
        height: "clamp(560px, 73vh, 690px)",
        background: "transparent",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-10 bottom-12 top-16 rounded-full opacity-45 blur-[80px]"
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
      <iframe
        ref={iframeRef}
        src={`/iphone18-simulator.html?embed=phone&theme=dark&season=${initialSeasonRef.current}`}
        title="iPhone 18 Pro — Locket Gold iOS 26 Simulator"
        className="relative z-10 block h-full w-full border-0 bg-transparent"
        style={{
          colorScheme: "dark",
          background: "transparent",
          backgroundColor: "transparent",
        }}
        onLoad={() => syncIframeAppearance(season)}
        loading="eager"
      />
    </div>
  );
}
