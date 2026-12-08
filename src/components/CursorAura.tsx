"use client";

import { useEffect, useRef } from "react";

export function CursorAura() {
  const outerRef = useRef<HTMLDivElement | null>(null);
  const coreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!finePointer || reducedMotion) return;

    const outer = outerRef.current;
    const core = coreRef.current;
    if (!outer || !core) return;

    let rafId = 0;
    let active = false;
    let tone: "gold" | "spotify" | "youtube" = "gold";
    let ox = window.innerWidth * 0.5;
    let oy = window.innerHeight * 0.35;
    let cx = ox;
    let cy = oy;
    let tx = ox;
    let ty = oy;

    const applyTone = (next: "gold" | "spotify" | "youtube") => {
      if (tone === next) return;
      tone = next;
      if (next === "spotify") {
        outer.style.background =
          "radial-gradient(circle, rgba(29, 185, 84, 0.14) 0%, rgba(29, 185, 84, 0.045) 40%, transparent 72%)";
        core.style.background =
          "radial-gradient(circle, rgba(94, 240, 146, 0.22) 0%, rgba(29, 185, 84, 0.06) 46%, transparent 72%)";
      } else if (next === "youtube") {
        outer.style.background =
          "radial-gradient(circle, rgba(239, 68, 68, 0.14) 0%, rgba(239, 68, 68, 0.04) 40%, transparent 72%)";
        core.style.background =
          "radial-gradient(circle, rgba(252, 129, 129, 0.2) 0%, rgba(239, 68, 68, 0.055) 46%, transparent 72%)";
      } else {
        outer.style.background =
          "radial-gradient(circle, rgba(245, 196, 61, 0.13) 0%, rgba(245, 196, 61, 0.04) 40%, transparent 72%)";
        core.style.background =
          "radial-gradient(circle, rgba(255, 224, 128, 0.22) 0%, rgba(245, 196, 61, 0.06) 46%, transparent 72%)";
      }
    };

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      const target = e.target as HTMLElement | null;
      const accentHost = target?.closest<HTMLElement>("[data-accent]");
      const accentVal = accentHost?.dataset.accent;
      applyTone(
        accentVal === "spotify"
          ? "spotify"
          : accentVal === "youtube"
            ? "youtube"
            : "gold"
      );

      if (!active) {
        active = true;
        outer.style.opacity = "1";
        core.style.opacity = "1";
      }
    };

    const onLeave = () => {
      active = false;
      outer.style.opacity = "0";
      core.style.opacity = "0";
    };

    const loop = () => {
      ox += (tx - ox) * 0.095;
      oy += (ty - oy) * 0.095;
      cx += (tx - cx) * 0.22;
      cy += (ty - cy) * 0.22;
      outer.style.transform = `translate3d(${(ox - 280).toFixed(1)}px, ${(oy - 280).toFixed(1)}px, 0)`;
      core.style.transform = `translate3d(${(cx - 110).toFixed(1)}px, ${(cy - 110).toFixed(1)}px, 0)`;

      const settled =
        !active ||
        (Math.abs(tx - ox) < 0.2 &&
          Math.abs(ty - oy) < 0.2 &&
          Math.abs(tx - cx) < 0.2 &&
          Math.abs(ty - cy) < 0.2);

      if (settled) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(loop);
    };

    const wakeLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(loop);
    };

    const onMoveTracked = (e: PointerEvent) => {
      onMove(e);
      wakeLoop();
    };

    window.addEventListener("pointermove", onMoveTracked, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMoveTracked);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <>
      <div
        ref={outerRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10 h-[560px] w-[560px] rounded-full opacity-0 transition-opacity duration-500 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(245, 196, 61, 0.13) 0%, rgba(245, 196, 61, 0.04) 40%, transparent 72%)",
        }}
      />
      <div
        ref={coreRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-10 h-[220px] w-[220px] rounded-full opacity-0 transition-opacity duration-300 will-change-transform"
        style={{
          background:
            "radial-gradient(circle, rgba(255, 224, 128, 0.22) 0%, rgba(245, 196, 61, 0.06) 46%, transparent 72%)",
        }}
      />
    </>
  );
}
