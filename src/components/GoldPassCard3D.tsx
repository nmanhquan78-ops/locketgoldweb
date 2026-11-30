"use client";

/*
 * Volumetric 5-layer 3D Membership Pass
 * Ported from MotionSites Animated Cards (perspective: 1350px, 1.5925 ratio,
 * damping 0.08, 5 stacked Z-depth slices) remapped to Obsidian Gold tokens.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowsClockwise, ShieldCheck } from "@phosphor-icons/react";
import { CONTACT_CONFIG } from "@/lib/config";

const THICKNESS_LAYERS = [-2, -1, 0, 1, 2] as const;

export function GoldPassCard3D() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const card3dRef = useRef<HTMLDivElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);

  const [flipped, setFlipped] = useState(false);

  // WHY: Keep pointer and inertia state in refs so 60fps tilt never triggers React re-renders.
  const motionRef = useRef({
    tiltX: 0,
    tiltY: 0,
    targetTiltX: 0,
    targetTiltY: 0,
    flipY: 0,
    targetFlipY: 0,
    glareX: 50,
    glareY: 50,
    targetGlareX: 50,
    targetGlareY: 50,
  });

  useEffect(() => {
    motionRef.current.targetFlipY = flipped ? 180 : 0;
  }, [flipped]);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      if (card3dRef.current) {
        card3dRef.current.style.transform = `rotateY(${flipped ? 180 : 0}deg)`;
      }
      return;
    }

    let rafId = 0;

    const tick = () => {
      const m = motionRef.current;
      m.tiltX += (m.targetTiltX - m.tiltX) * 0.08;
      m.tiltY += (m.targetTiltY - m.tiltY) * 0.08;
      m.flipY += (m.targetFlipY - m.flipY) * 0.1;
      m.glareX += (m.targetGlareX - m.glareX) * 0.1;
      m.glareY += (m.targetGlareY - m.glareY) * 0.1;

      const card = card3dRef.current;
      if (card) {
        const totalY = m.flipY + m.tiltY;
        card.style.transform = `rotateX(${m.tiltX.toFixed(2)}deg) rotateY(${totalY.toFixed(2)}deg) rotateZ(-1.5deg)`;
      }

      const glare = glareRef.current;
      if (glare) {
        glare.style.background = `radial-gradient(circle 240px at ${m.glareX.toFixed(1)}% ${m.glareY.toFixed(1)}%, var(--accent-soft), transparent 72%)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [flipped]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = stageRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;

      const rx = Math.max(-1, Math.min(1, (nx - 0.5) * 2));
      const ry = Math.max(-1, Math.min(1, (ny - 0.5) * 2));

      motionRef.current.targetTiltX = -ry * 11;
      motionRef.current.targetTiltY = rx * 14;
      motionRef.current.targetGlareX = nx * 100;
      motionRef.current.targetGlareY = ny * 100;
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    motionRef.current.targetTiltX = 0;
    motionRef.current.targetTiltY = 0;
    motionRef.current.targetGlareX = 50;
    motionRef.current.targetGlareY = 50;
  }, []);

  const toggleFlip = useCallback(() => {
    setFlipped((prev) => !prev);
  }, []);

  return (
    <div
      data-dog-poi="gold-pass"
      className="relative mx-auto w-full max-w-[420px] select-none"
    >
      <div
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onClick={toggleFlip}
        className="pass-stage relative w-full cursor-pointer"
        style={{ aspectRatio: "1.5925 / 1" }}
      >
        <div
          ref={card3dRef}
          className="pass-3d relative h-full w-full"
          style={{
            boxShadow: "var(--shadow-gold)",
            borderRadius: "var(--radius-lg)",
          }}
        >
          {THICKNESS_LAYERS.map((zOffset, idx) => {
            const isBack = idx === 0;
            const isFront = idx === THICKNESS_LAYERS.length - 1;

            if (!isFront && !isBack) {
              return (
                <div
                  key={zOffset}
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-[24px] border border-[var(--accent-border)] bg-[var(--surface-raised)]"
                  style={{ transform: `translateZ(${zOffset}px)` }}
                />
              );
            }

            if (isFront) {
              return (
                <div
                  key={zOffset}
                  className="pass-face absolute inset-0 overflow-hidden rounded-[24px] border border-[var(--accent-border)] bg-[var(--surface)]"
                  style={{
                    transform: `translateZ(${zOffset}px)`,
                    boxShadow: "var(--shadow-card)",
                  }}
                >
                  {/* Brushed obsidian + gold diagonal sheen */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        "linear-gradient(135deg, var(--accent-soft) 0%, transparent 44%, transparent 72%, rgba(255,255,255,0.04) 100%)",
                    }}
                  />
                  {/* Pointer-tracking gold glare */}
                  <div
                    ref={glareRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                  />

                  <div className="relative z-10 flex h-full flex-col justify-between p-5 sm:p-6">
                    {/* Top row */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-lg sm:text-xl font-bold tracking-[0.06em] text-[var(--accent)]">
                          LOCKET GOLD
                        </p>
                        <p className="mt-0.5 font-mono-num text-[10px] sm:text-[11px] tracking-[0.14em] text-[var(--fg-muted)]">
                          CHÍNH CHỦ · 0 MẬT KHẨU
                        </p>
                      </div>
                      <span
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]"
                        aria-hidden="true"
                      >
                        <ShieldCheck size={17} weight="duotone" />
                      </span>
                    </div>

                    {/* Middle metallic gold contact chip (ported from animated-cards.md) */}
                    <div className="flex items-center justify-between">
                      <svg
                        className="h-8 w-8 sm:h-9 sm:w-9"
                        viewBox="0 0 60 60"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          fillRule="evenodd"
                          clipRule="evenodd"
                          d="M20 8H40V14C40.0016 14.5299 40.2128 15.0377 40.5875 15.4125C40.9623 15.7872 41.4701 15.9984 42 16H59V24H42C41.4701 24.0016 40.9623 24.2128 40.5875 24.5875C40.2128 24.9623 40.0016 25.4701 40 26V52H20V8ZM18 8H8.00039C4.47435 8 1.56576 10.6083 1.08 14H18V8ZM1 16V24V26V34V36V44H18V36H1V34H18V26H1V24H18V16H1ZM1.08 46C1.56576 49.3917 4.47435 52 8.00039 52H18V46H1.08ZM42 14V8H52.0004C55.5264 8 58.4342 10.6084 58.92 14H42ZM59 26H42V34H59V26ZM59 36H42V44H59V36ZM52.0004 52H42V46H58.92C58.4342 49.3916 55.5264 52 52.0004 52Z"
                          fill="url(#locketGoldChipGrad)"
                        />
                        <defs>
                          <linearGradient
                            id="locketGoldChipGrad"
                            x1="10"
                            y1="8"
                            x2="50"
                            y2="52"
                            gradientUnits="userSpaceOnUse"
                          >
                            <stop stopColor="var(--accent-hover)" />
                            <stop offset="0.55" stopColor="var(--accent)" />
                            <stop offset="1" stopColor="var(--fg-muted)" />
                          </linearGradient>
                        </defs>
                      </svg>
                      <span className="font-mono-num text-[11px] tracking-[0.16em] text-[var(--fg-subtle)]">
                        PASS 2026
                      </span>
                    </div>

                    {/* Bottom bonus & intersecting circles */}
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--fg-subtle)]">
                          Quà tặng kèm
                        </p>
                        <p className="mt-0.5 text-xs sm:text-sm font-medium text-[var(--fg)]">
                          Spotify + YouTube No-Ad
                        </p>
                      </div>
                      <div
                        className="flex items-center -space-x-2.5"
                        aria-hidden="true"
                      >
                        <span className="h-6 w-6 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)]" />
                        <span className="h-6 w-6 rounded-full border border-[var(--spotify-border)] bg-[var(--spotify-soft)]" />
                      </div>
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={zOffset}
                className="pass-face pass-back absolute inset-0 overflow-hidden rounded-[24px] border border-[var(--border-strong)] bg-[var(--surface-raised)]"
                style={{
                  transform: `translateZ(${zOffset}px) rotateY(180deg)`,
                  boxShadow: "var(--shadow-card)",
                }}
              >
                {/* Magnetic obsidian strip */}
                <div
                  aria-hidden="true"
                  className="mt-5 h-9 w-full border-y border-[var(--border)] bg-[var(--bg)]"
                />
                <div className="flex h-[calc(100%-3.5rem)] flex-col justify-between p-5 sm:p-6">
                  <div className="space-y-2 font-mono-num text-xs sm:text-[13px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[var(--fg-subtle)]">MÃ THẺ</span>
                      <span className="font-semibold tracking-[0.08em] text-[var(--accent)]">
                        ID: LOCKET-CHILL-GOLD
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
                      <span className="text-[var(--fg-subtle)]">THANH TOÁN</span>
                      <span className="text-[var(--fg)]">MB SEPAY · 24/7</span>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2">
                      <span className="text-[var(--fg-subtle)]">HỖ TRỢ</span>
                      <span className="text-[var(--fg)]">
                        ZALO {CONTACT_CONFIG.zaloPhone}
                      </span>
                    </div>
                  </div>

                  <p className="font-mono-num text-[10px] tracking-[0.12em] text-[var(--fg-subtle)]">
                    KHÔNG APP THỨ 3 · KHÔNG ICLOUD · KHÔNG MẬT KHẨU
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dedicated accessible icon-only flip control outside clickable card div */}
      <div className="mt-3 flex items-center justify-between px-1">
        <span className="font-mono-num text-[11px] tracking-[0.12em] text-[var(--fg-subtle)]">
          {flipped ? "MẶT SAU · XÁC THỰC" : "MẶT TRƯỚC · THẺ THÀNH VIÊN"}
        </span>
        <button
          type="button"
          onClick={toggleFlip}
          aria-label="Lật thẻ 3D"
          title="Lật thẻ"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--fg-muted)] transition-[color,border-color,transform] duration-200 hover:border-[var(--accent-border)] hover:text-[var(--accent)] active:scale-95 cursor-pointer"
        >
          <ArrowsClockwise size={18} weight="regular" />
        </button>
      </div>
    </div>
  );
}
