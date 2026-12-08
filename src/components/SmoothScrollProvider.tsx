"use client";

/*
 * Adapted from MotionSites Velia (Lenis engine) and
 * Lucian UX/UI Prompt #058 (Reading Progress)
 * MIT License (c) 2026 Seokwoooo
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SECTION_IDS = [
  "hero",
  "quyen-loi",
  "bang-gia",
  "footer",
] as const;

interface SmoothScrollContextValue {
  scrollTo: (target: string | number) => void;
  stop: () => void;
  start: () => void;
  activeChapter: string;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: () => {},
  stop: () => {},
  start: () => {},
  activeChapter: "hero",
});

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}

interface SmoothScrollProviderProps {
  children: ReactNode;
}

export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const [activeChapter, setActiveChapter] = useState<string>("hero");

  const updateProgress = useCallback(() => {
    const bar = progressBarRef.current;
    if (!bar) return;
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    const ratio =
      maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }, []);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const coarsePointer = window.matchMedia("(pointer: coarse)").matches;

    let rafId = 0;

    if (!reducedMotion && !coarsePointer) {
      const lenis = new Lenis({
        duration: 1.05,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      lenis.on("scroll", () => {
        ScrollTrigger.update();
        updateProgress();
      });

      const raf = (time: number) => {
        if (!document.hidden) {
          lenis.raf(time);
        }
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const handleNativeScroll = () => {
      updateProgress();
      const scrollPos = window.scrollY + window.innerHeight * 0.35;
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 48;

      if (atBottom) {
        setActiveChapter("footer");
        return;
      }

      let current: string = "hero";
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.offsetTop <= scrollPos) {
          current = id;
        }
      }
      setActiveChapter(current);
    };

    handleNativeScroll();
    window.addEventListener("scroll", handleNativeScroll, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", handleNativeScroll);
      window.removeEventListener("resize", updateProgress);
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, [updateProgress]);

  const scrollTo = useCallback((target: string | number) => {
    if (lenisRef.current) {
      if (typeof target === "string") {
        const el = document.querySelector<HTMLElement>(target);
        if (el) {
          lenisRef.current.scrollTo(el, { offset: -76 });
        }
      } else {
        lenisRef.current.scrollTo(target);
      }
      return;
    }

    if (typeof target === "string") {
      const el = document.querySelector<HTMLElement>(target);
      if (el) {
        const y = el.getBoundingClientRect().top + window.scrollY - 76;
        window.scrollTo({ top: Math.max(0, y) });
      }
    } else {
      window.scrollTo({ top: target });
    }
  }, []);

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  return (
    <SmoothScrollContext.Provider
      value={{ scrollTo, stop, start, activeChapter }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-16 z-50 h-[2px] bg-transparent"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[var(--accent)] will-change-transform"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {children}
    </SmoothScrollContext.Provider>
  );
}
