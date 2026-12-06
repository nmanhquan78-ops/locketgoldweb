"use client";

import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Gift, Sparkle } from "@phosphor-icons/react";
import { fireConfettiBurst } from "@/lib/confettiBurst";
import type { SeasonId } from "@/lib/season";

interface SeasonalCharactersProps {
  season: SeasonId;
  hidden: boolean;
}

const SANTA_QUIPS = [
  "Ho ho! Quà Locket Gold tới đây!",
  "Giáng Sinh an lành, nhận tuyết may mắn nè!",
  "Bấm trúng ông già Noel rồi, nổ pháo quà!",
  "Free Spotify DNS nằm sẵn trong gói đó!",
] as const;

const TET_QUIPS = [
  "Chúc mừng năm mới, phát tài phát lộc!",
  "Nhận lì xì Locket Gold đỏ rực nào!",
] as const;

const HALLOWEEN_QUIPS = [
  "Hù! Bắt được bé ma nghịch ngợm rồi!",
  "Halloween vui vẻ, ảnh nét không mờ!",
] as const;

function SantaSvg({ running }: { running: boolean }) {
  return (
    <svg
      width="76"
      height="78"
      viewBox="0 0 76 78"
      fill="none"
      aria-hidden="true"
      className={running ? "scale-x-100" : "-rotate-6"}
    >
      {/* Gift Sack */}
      <ellipse cx="18" cy="48" rx="13" ry="15" fill="#92400E" stroke="#FBBF24" strokeWidth="2" />
      <path d="M12 36 Q18 28 24 36" fill="#B45309" />
      <rect x="14" y="34" width="8" height="4" rx="2" fill="#FDE047" />
      {/* Boots */}
      <ellipse cx="32" cy="70" rx="7" ry="4" fill="#18181B" />
      <ellipse cx="48" cy="70" rx="7" ry="4" fill="#18181B" />
      {/* Red Suit Body */}
      <rect x="24" y="42" width="30" height="24" rx="11" fill="#DC2626" />
      {/* Gold Belt & Buckle */}
      <rect x="24" y="53" width="30" height="5" fill="#18181B" />
      <rect x="35" y="52" width="8" height="7" rx="1.5" stroke="#FDE047" strokeWidth="2" fill="#FBBF24" />
      {/* Fluffy Trim */}
      <rect x="22" y="62" width="34" height="6" rx="3" fill="#FFF" />
      {/* Head & Rosy Face */}
      <circle cx="40" cy="30" r="13" fill="#FDBA74" />
      <circle cx="35" cy="32" r="2.2" fill="#FB7185" opacity="0.65" />
      <circle cx="46" cy="32" r="2.2" fill="#FB7185" opacity="0.65" />
      <circle cx="36" cy="27" r="1.6" fill="#18181B" />
      <circle cx="45" cy="27" r="1.6" fill="#18181B" />
      {/* Fluffy White Beard */}
      <path
        d="M27 32 C27 46 34 50 40 50 C46 50 53 46 53 32 C49 36 45 34 40 36 C35 34 31 36 27 32 Z"
        fill="#FFFFFF"
      />
      {/* Santa Hat */}
      <path d="M27 24 Q38 4 58 17 L50 25 Z" fill="#DC2626" />
      <rect x="25" y="21" width="28" height="6" rx="3" fill="#FFFFFF" />
      <circle cx="59" cy="18" r="4.5" fill="#FFFFFF" />
      {/* Waving Glove */}
      <circle cx="59" cy="44" r="5" fill="#DC2626" />
      <circle cx="61" cy="40" r="3.5" fill="#FFF" />
    </svg>
  );
}

function TetMascotSvg() {
  return (
    <svg width="68" height="72" viewBox="0 0 68 72" fill="none" aria-hidden="true">
      <rect x="14" y="18" width="40" height="48" rx="10" fill="#DC2626" stroke="#FDE047" strokeWidth="2.5" />
      <path d="M14 34 Q34 46 54 34" stroke="#FDE047" strokeWidth="3" fill="none" />
      <circle cx="34" cy="37" r="8" fill="#FDE047" />
      <path d="M31 34 L37 34 L34 41 Z" fill="#DC2626" />
      <circle cx="25" cy="24" r="3" fill="#FEF08A" />
      <circle cx="43" cy="24" r="3" fill="#FEF08A" />
    </svg>
  );
}

function HalloweenGhostSvg() {
  return (
    <svg width="68" height="72" viewBox="0 0 68 72" fill="none" aria-hidden="true">
      <path
        d="M16 46 C16 24 52 24 52 46 L52 62 L44 56 L36 62 L28 56 L16 62 Z"
        fill="#F8FAFC"
      />
      <circle cx="28" cy="38" r="3" fill="#18181B" />
      <circle cx="40" cy="38" r="3" fill="#18181B" />
      <path d="M30 45 Q34 49 38 45" stroke="#18181B" strokeWidth="2" strokeLinecap="round" />
      <path d="M22 24 L34 6 L46 24 Z" fill="#6D28D9" />
      <ellipse cx="34" cy="24" rx="18" ry="4" fill="#F97316" />
    </svg>
  );
}

export function SeasonalCharacters({ season, hidden }: SeasonalCharactersProps) {
  const [mode, setMode] = useState<"idle" | "peek" | "dash">("idle");
  const [quip, setQuip] = useState<string | null>(null);
  const [giftCount, setGiftCount] = useState(0);

  useEffect(() => {
    if (season === "normal" || hidden) {
      setMode("idle");
      return;
    }

    const initialTimer = window.setTimeout(() => {
      setMode("peek");
    }, 3200);

    let tick = 0;
    const cycleTimer = window.setInterval(() => {
      tick += 1;
      setMode(tick % 2 === 1 ? "dash" : "peek");
    }, 15500);

    return () => {
      window.clearTimeout(initialTimer);
      window.clearInterval(cycleTimer);
    };
  }, [season, hidden]);

  useEffect(() => {
    if (!quip) return;
    const t = window.setTimeout(() => setQuip(null), 3200);
    return () => window.clearTimeout(t);
  }, [quip]);

  const handleCharacterClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      fireConfettiBurst(e.clientX, e.clientY, season);
      const pool =
        season === "christmas"
          ? SANTA_QUIPS
          : season === "tet"
            ? TET_QUIPS
            : HALLOWEEN_QUIPS;
      setGiftCount((c) => {
        const next = c + 1;
        setQuip(pool[next % pool.length]);
        return next;
      });
    },
    [season]
  );

  if (season === "normal" || hidden) return null;

  const ariaLabel =
    season === "christmas"
      ? "Ông già Noel LocketChill — Bấm để tung quà"
      : season === "tet"
        ? "Lì xì may mắn — Bấm để mở pháo hoa"
        : "Bé ma Halloween — Bấm để tung kẹo";

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden">
      <AnimatePresence mode="wait">
        {mode === "peek" && (
          <motion.div
            key="seasonal-peek"
            initial={{ x: -96, opacity: 0, rotate: -10 }}
            animate={{ x: -6, opacity: 1, rotate: [0, 5, 0] }}
            exit={{ x: -96, opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-auto fixed bottom-24 left-0 flex items-center gap-2 sm:bottom-28"
          >
            <button
              type="button"
              onClick={handleCharacterClick}
              aria-label={ariaLabel}
              className="group relative flex items-center justify-center rounded-r-3xl p-1 transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            >
              {season === "christmas" ? (
                <SantaSvg running={false} />
              ) : season === "tet" ? (
                <TetMascotSvg />
              ) : (
                <HalloweenGhostSvg />
              )}
              <span className="sr-only">{ariaLabel}</span>
            </button>

            <AnimatePresence>
              {quip && (
                <motion.div
                  initial={{ opacity: 0, y: 6, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -4 }}
                  className="max-w-[205px] rounded-2xl border border-[var(--accent-border)] bg-[var(--surface-glass)] px-3 py-2 text-xs font-semibold text-[var(--fg)] shadow-[var(--shadow-gold)] backdrop-blur-md"
                >
                  <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
                    <Gift size={13} weight="fill" />
                    <span>Quà #{giftCount}</span>
                  </span>
                  <p className="mt-0.5 leading-snug text-[var(--fg)]">{quip}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}

        {mode === "dash" && (
          <motion.div
            key="seasonal-dash"
            initial={{ x: "-12vw", y: 0 }}
            animate={{
              x: "106vw",
              y: [0, -14, 0, -12, 0, -14, 0],
            }}
            transition={{ duration: 8.8, ease: "linear" }}
            onAnimationComplete={() => setMode("peek")}
            className="pointer-events-auto fixed bottom-3 left-0 z-30 flex items-center gap-2 sm:bottom-5"
          >
            <button
              type="button"
              onClick={handleCharacterClick}
              aria-label={ariaLabel}
              className="relative flex items-center gap-1 rounded-full p-1 transition-transform hover:scale-110 active:scale-95 cursor-pointer"
            >
              {season === "christmas" ? (
                <SantaSvg running />
              ) : season === "tet" ? (
                <TetMascotSvg />
              ) : (
                <HalloweenGhostSvg />
              )}
              <Sparkle
                size={16}
                weight="fill"
                className="animate-pulse text-[var(--accent)]"
              />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
