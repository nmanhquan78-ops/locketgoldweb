"use client";

/*
 * Adapted from MotionSites Velia (Lenis engine) and
 * Lucian UX/UI Prompt #058 (Reading Progress) & #275 (Scrollspy TOC)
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

export interface ChapterItem {
  id: string;
  num: string;
  label: string;
}

export const STORY_CHAPTERS: readonly ChapterItem[] = [
  { id: "hero", num: "01", label: "Mở màn" },
  { id: "quyen-loi", num: "02", label: "Quyền lợi" },
  { id: "cach-lam", num: "03", label: "Cách làm" },
  { id: "bang-gia", num: "04", label: "Bảng giá" },
  { id: "danh-gia", num: "05", label: "Đánh giá" },
  { id: "footer", num: "06", label: "Liên hệ" },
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

    let rafId = 0;

    if (!reducedMotion) {
      const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
      });
      lenisRef.current = lenis;

      lenis.on("scroll", () => {
        ScrollTrigger.update();
        updateProgress();
      });

      const raf = (time: number) => {
        lenis.raf(time);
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

      let current = "hero";
      for (const chapter of STORY_CHAPTERS) {
        const el = document.getElementById(chapter.id);
        if (el && el.offsetTop <= scrollPos) {
          current = chapter.id;
        }
      }
      setActiveChapter(current);
    };

    handleNativeScroll();
    window.addEventListener("scroll", handleNativeScroll, { passive: true });
    window.addEventListener("resize", updateProgress, { passive: true });

    return () => {
      window.removeEventListener("scroll", handleNativeScroll);
      window.removeEventListener("resize", updateProgress);
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
    };
  }, [updateProgress]);

  const scrollTo = useCallback((target: string | number) => {
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(target, { offset: -72 });
      return;
    }

    if (typeof target === "number") {
      window.scrollTo({ top: target });
      return;
    }

    const id = target.replace(/^#/, "");
    const el = document.getElementById(id);
    if (el) {
      const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 72);
      window.scrollTo({ top });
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
      {/* Reading Progress Bar 2px directly under Sticky Navbar */}
      <div
        className="fixed left-0 right-0 top-16 z-40 h-[2px] pointer-events-none bg-transparent"
        aria-hidden="true"
      >
        <div
          ref={progressBarRef}
          className="h-full w-full origin-left bg-[var(--accent)]"
          style={{ transform: "scaleX(0)" }}
        />
      </div>

      {/* Scrollspy Chapter Rail (01-06) fixed left edge on xl+ */}
      <nav
        aria-label="Mục lục chương"
        className="fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 xl:flex flex-col gap-1.5"
      >
        {STORY_CHAPTERS.map((chapter) => {
          const isActive = activeChapter === chapter.id;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => scrollTo(`#${chapter.id}`)}
              aria-label={`Đi tới chương ${chapter.num}: ${chapter.label}`}
              aria-current={isActive ? "location" : undefined}
              className="group flex items-center gap-2.5 min-h-[36px] px-1.5 py-1 text-left cursor-pointer focus-visible:rounded-md"
            >
              <span
                className={`block h-[2px] rounded-full transition-[width,background-color] duration-300 ${
                  isActive
                    ? "w-6 bg-[var(--accent)]"
                    : "w-2.5 bg-[var(--border-strong)] group-hover:w-4 group-hover:bg-[var(--fg-muted)]"
                }`}
              />
              <span
                className={`font-mono-num text-[11px] tracking-[0.12em] transition-colors duration-200 ${
                  isActive
                    ? "text-[var(--accent)] font-semibold"
                    : "text-[var(--fg-subtle)] group-hover:text-[var(--fg-muted)]"
                }`}
              >
                {chapter.num}
              </span>
            </button>
          );
        })}
      </nav>

      {children}
    </SmoothScrollContext.Provider>
  );
}
