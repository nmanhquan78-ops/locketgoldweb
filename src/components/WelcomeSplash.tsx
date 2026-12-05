"use client";

/*
 * Celebratory Welcome Splash adapted from LucianLabs #256 Site Preloader (MIT)
 * paired with staggered cream-gold display reveal.
 */

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CrownSimple, Sparkle } from "@phosphor-icons/react";
import { getSeasonMeta, type SeasonId } from "@/lib/season";

interface WelcomeSplashProps {
  visible: boolean;
  season: SeasonId;
  onFinish: () => void;
}

export function WelcomeSplash({
  visible,
  season,
  onFinish,
}: WelcomeSplashProps) {
  const meta = getSeasonMeta(season);

  useEffect(() => {
    if (!visible) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const timer = setTimeout(onFinish, reduced ? 400 : 1350);
    return () => clearTimeout(timer);
  }, [visible, onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="presentation"
          onClick={onFinish}
          initial={{ opacity: 1 }}
          exit={{
            clipPath: "inset(0 0 100% 0)",
            opacity: 0.92,
            transition: { duration: 0.56, ease: [0.76, 0, 0.24, 1] },
          }}
          style={{ clipPath: "inset(0 0 0% 0)" }}
          className="fixed inset-0 z-[80] flex cursor-pointer select-none flex-col items-center justify-center overflow-hidden bg-[linear-gradient(155deg,#fff1c2_0%,#fef8e7_54%,#f7e09c_100%)] px-6 text-[#18130a]"
        >
          {/* Ambient radial halo */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                season === "tet"
                  ? "radial-gradient(circle at 50% 42%, rgba(244, 63, 94, 0.16), transparent 60%)"
                  : season === "halloween"
                    ? "radial-gradient(circle at 50% 42%, rgba(249, 115, 22, 0.18), transparent 60%)"
                    : season === "christmas"
                      ? "radial-gradient(circle at 50% 42%, rgba(34, 197, 94, 0.15), transparent 60%)"
                      : "radial-gradient(circle at 50% 42%, rgba(245, 196, 61, 0.26), transparent 62%)",
            }}
          />

          <div className="relative z-10 flex -rotate-[3deg] flex-col items-center text-center">
            <motion.span
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.36, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[clamp(2.2rem,8.2vw,4.7rem)] font-black leading-[0.94] tracking-[-0.04em] text-[#1c160b]"
            >
              LOCKETCHILL
            </motion.span>

            <motion.span
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.36, delay: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="font-display mt-1 text-[clamp(2.5rem,9.2vw,5.4rem)] font-black leading-[0.92] tracking-[-0.04em] text-[#b47306]"
            >
              GOLD
            </motion.span>

            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.88 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.38, delay: 0.58, ease: [0.34, 1.45, 0.64, 1] }}
              className="mt-2 inline-flex items-center gap-2 rounded-full bg-[#18130a] px-5 py-1.5 text-[#fcd34d] shadow-[0_14px_30px_-10px_rgba(24,19,10,0.45)]"
            >
              <CrownSimple size={18} weight="fill" />
              <span className="font-display text-[clamp(1.25rem,3.6vw,2rem)] font-black tracking-[0.04em]">
                {meta.welcomeBadge}
              </span>
              <Sparkle size={16} weight="fill" />
            </motion.div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.82 }}
            className="relative z-10 mt-8 rotate-0 text-center text-xs sm:text-sm font-semibold tracking-[0.02em] text-[#4c3e24]"
          >
            {meta.welcomeSubtitle}
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
