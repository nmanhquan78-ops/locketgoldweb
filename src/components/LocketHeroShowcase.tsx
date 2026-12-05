"use client";

/*
 * Interactive Dimensional iPhone 18 Pro (f_forumv3 Chassis Spec) + Opened Locket App
 * Ported hardware bezel, titanium finishes, antenna bands, and side controls from
 * f_forumv3/public/iphone18-simulator.html paired with CodeFronts 3D phone tilt physics (MIT).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Camera,
  CheckCircle,
  CrownSimple,
  FlowerLotus,
  Ghost,
  Heart,
  Image as ImageIcon,
  QrCode,
  Snowflake,
  Sparkle,
} from "@phosphor-icons/react";
import type { SeasonId } from "@/lib/season";
import {
  LocketLogoMark,
  SpotifyLogoMark,
  YouTubeNoAdMark,
} from "./BrandMarks";

interface LocketMoment {
  id: string;
  sender: string;
  time: string;
  caption: string;
  tag: string;
  backdrop: string;
  accentKind: "locket" | "spotify" | "youtube";
}

const LOCKET_MOMENTS: readonly LocketMoment[] = [
  {
    id: "gold-moment",
    sender: "@khang.ng",
    time: "Vừa xong",
    caption: "Hoàng hôn hôm nay",
    tag: "Ảnh thư viện HD",
    backdrop:
      "radial-gradient(120% 95% at 24% 18%, rgba(255, 204, 84, 0.78) 0%, rgba(196, 98, 34, 0.56) 44%, rgba(16, 14, 20, 0.94) 100%)",
    accentKind: "locket",
  },
  {
    id: "spotify-moment",
    sender: "@trucly.05",
    time: "2 phút trước",
    caption: "Đang phát nhạc đêm",
    tag: "FREE Spotify DNS",
    backdrop:
      "radial-gradient(115% 95% at 78% 20%, rgba(29, 185, 84, 0.74) 0%, rgba(16, 78, 48, 0.58) 46%, rgba(11, 16, 15, 0.94) 100%)",
    accentKind: "spotify",
  },
  {
    id: "youtube-moment",
    sender: "@duytuan_",
    time: "5 phút trước",
    caption: "Xem tắt màn hình",
    tag: "YouTube No-Ad",
    backdrop:
      "radial-gradient(115% 95% at 50% 18%, rgba(245, 196, 61, 0.6) 0%, rgba(196, 56, 56, 0.48) 48%, rgba(14, 12, 16, 0.94) 100%)",
    accentKind: "youtube",
  },
] as const;

type TitaniumFinish = "black" | "burgundy" | "silver" | "glacier";

const TITANIUM_PALETTE: Record<
  TitaniumFinish,
  { a: string; b: string; c: string; antenna: string }
> = {
  black: {
    a: "#2f2f35",
    b: "#0f0f13",
    c: "#585862",
    antenna: "rgba(255,255,255,0.14)",
  },
  burgundy: {
    a: "#7a2a3c",
    b: "#3d1019",
    c: "#9a4356",
    antenna: "rgba(255,255,255,0.16)",
  },
  silver: {
    a: "#e7e7ec",
    b: "#a8a8b2",
    c: "#ffffff",
    antenna: "rgba(0,0,0,0.14)",
  },
  glacier: {
    a: "#c9deed",
    b: "#86acc7",
    c: "#eef6fc",
    antenna: "rgba(0,0,0,0.14)",
  },
};

type PhoneViewTab = "locket" | "homescreen" | "spotify";

const CYCLE_MS = 4200;

interface LocketHeroShowcaseProps {
  season: SeasonId;
}

export function LocketHeroShowcase({ season }: LocketHeroShowcaseProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const phoneRef = useRef<HTMLDivElement | null>(null);
  const floatLeftRef = useRef<HTMLDivElement | null>(null);
  const floatRightRef = useRef<HTMLDivElement | null>(null);
  const floatBottomRef = useRef<HTMLDivElement | null>(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [phoneTab, setPhoneTab] = useState<PhoneViewTab>("locket");
  const [paused, setPaused] = useState(false);
  const [heartPulseKey, setHeartPulseKey] = useState(0);
  const [silentMode, setSilentMode] = useState(false);
  const [screenDimmed, setScreenDimmed] = useState(false);
  const [islandBanner, setIslandBanner] = useState<string | null>(null);
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const defaultFinish: TitaniumFinish =
    season === "tet" || season === "christmas" ? "burgundy" : "black";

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

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced || paused || screenDimmed) return;

    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % LOCKET_MOMENTS.length);
    }, CYCLE_MS);
    return () => clearInterval(timer);
  }, [paused, screenDimmed]);

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) return;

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
      if (floatLeftRef.current) {
        floatLeftRef.current.style.transform = `translate3d(${(m.px * -16).toFixed(2)}px, ${(m.py * -14).toFixed(2)}px, 0) rotate(-6deg)`;
      }
      if (floatRightRef.current) {
        floatRightRef.current.style.transform = `translate3d(${(m.px * 18).toFixed(2)}px, ${(m.py * 12).toFixed(2)}px, 0) rotate(8deg)`;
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
      // WHY: Straightens tilted iPhone smoothly toward cursor while tilting with depth parallax.
      motionRef.current.trx = 6 + -ny * 10;
      motionRef.current.try = -8 + nx * 16;
      motionRef.current.trz = -2 + nx * 2.5;
      motionRef.current.tpx = nx;
      motionRef.current.tpy = ny;
    },
    []
  );

  const handlePointerLeave = useCallback(() => {
    setPaused(false);
    motionRef.current.trx = 6;
    motionRef.current.try = -12;
    motionRef.current.trz = -2.5;
    motionRef.current.tpx = 0;
    motionRef.current.tpy = 0;
  }, []);

  const flashIsland = (msg: string) => {
    setIslandBanner(msg);
    setTimeout(() => {
      setIslandBanner((cur) => (cur === msg ? null : cur));
    }, 1600);
  };

  const moment = LOCKET_MOMENTS[activeIdx] ?? LOCKET_MOMENTS[0];
  const finish = TITANIUM_PALETTE[defaultFinish];

  const SeasonBadgeIcon =
    season === "christmas"
      ? Snowflake
      : season === "tet"
        ? FlowerLotus
        : season === "halloween"
          ? Ghost
          : Sparkle;

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={handlePointerLeave}
      className="pass-stage relative mx-auto flex min-h-[540px] w-full max-w-[440px] items-center justify-center py-6 select-none"
    >
      {/* Orbital Halo Ring */}
      <div
        aria-hidden="true"
        className="orbit-halo-ring pointer-events-none absolute h-[380px] w-[380px] rounded-full border border-dashed border-[var(--accent-border)]/45"
        style={{
          maskImage:
            "radial-gradient(circle, transparent 48%, rgba(0,0,0,0.95) 68%, transparent 94%)",
          WebkitMaskImage:
            "radial-gradient(circle, transparent 48%, rgba(0,0,0,0.95) 68%, transparent 94%)",
        }}
      />

      {/* Ambient radial gold spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute h-[300px] w-[300px] rounded-full blur-[86px]"
        style={{
          background:
            "radial-gradient(circle, rgba(245, 196, 61, 0.24) 0%, rgba(29, 185, 84, 0.08) 54%, transparent 72%)",
        }}
      />

      {/* Floating Top-Left Card: Friend Locket Moment Thumbnail (f_forumv3 parallax style) */}
      <motion.div
        ref={floatLeftRef}
        initial={{ opacity: 0, x: -20, y: 12 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.72, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none hidden sm:flex absolute -left-2 lg:-left-6 top-14 z-20 flex-col gap-1.5 rounded-[20px] border border-[var(--border-strong)] bg-[var(--surface-glass)] p-2 backdrop-blur-[16px] shadow-[var(--shadow-card)] will-change-transform"
      >
        <div
          className="relative h-20 w-24 overflow-hidden rounded-[14px]"
          style={{
            background:
              "radial-gradient(circle at 28% 25%, #ffd257 0%, #c86428 52%, #18131d 100%)",
          }}
        >
          <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/65 px-2 py-0.5 font-mono-num text-[9px] font-bold text-white backdrop-blur-sm">
            HD 1080p
          </span>
        </div>
        <div className="flex items-center justify-between px-1">
          <span className="font-display text-[10px] font-bold text-[var(--fg)]">
            Locket Gold
          </span>
          <CrownSimple size={11} weight="fill" className="text-[var(--accent)]" />
        </div>
      </motion.div>

      {/* Floating Right Card: Tilted Quick Safari DNS QR + Seasonal Sticker (Uplocket-inspired) */}
      <motion.div
        ref={floatRightRef}
        initial={{ opacity: 0, x: 20, y: -10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ duration: 0.72, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none hidden sm:flex absolute -right-1 lg:-right-5 top-[44%] z-20 flex-col items-center rounded-[20px] border border-[var(--accent-border)] bg-white p-2.5 text-[#09090b] shadow-[0_24px_54px_-16px_rgba(0,0,0,0.85)] will-change-transform"
      >
        <div className="relative flex h-16 w-16 items-center justify-center rounded-[12px] bg-[#f8f5eb]">
          <QrCode size={52} weight="duotone" className="text-[#09090b]" />
          <span className="absolute flex h-5 w-5 items-center justify-center rounded-md bg-[var(--accent)] text-[#09090b] shadow-sm">
            <Camera size={11} weight="bold" />
          </span>
        </div>
        <span className="mt-1.5 font-mono-num text-[9px] font-extrabold uppercase tracking-[0.06em] text-[#09090b]">
          Quét QR Safari
        </span>

        {season !== "normal" && (
          <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-[#18130a] text-[var(--accent)] shadow-md">
            <SeasonBadgeIcon size={14} weight="fill" />
          </span>
        )}
      </motion.div>

      {/* Floating Bottom-Left Card: FREE Spotify DNS Mini Equalizer */}
      <motion.div
        ref={floatBottomRef}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.72, delay: 0.62, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none hidden sm:flex absolute -left-4 lg:-left-10 bottom-3 z-20 items-center gap-2.5 rounded-[18px] border border-[var(--spotify-border)] bg-[var(--surface-glass)] p-2 pr-3.5 backdrop-blur-[16px] shadow-[var(--shadow-card)] will-change-transform"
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

      {/* Center Plane: Machined iPhone 18 Pro Chassis (f_forumv3 dimensions & side keys) */}
      <div
        ref={phoneRef}
        className="relative z-10 h-[552px] w-[274px] sm:h-[580px] sm:w-[288px]"
        style={{
          transform:
            "perspective(1100px) rotateX(6deg) rotateY(-12deg) rotateZ(-2.5deg)",
        }}
      >
        {/* Left Titanium Hardware Keys (Action, Volume Up, Volume Down) */}
        {[
          { id: "action", top: "18%", h: 22, label: "Nút tác vụ" },
          { id: "volup", top: "26%", h: 42, label: "Tăng âm lượng" },
          { id: "voldown", top: "36%", h: 42, label: "Giảm âm lượng" },
        ].map((btn) => (
          <button
            key={btn.id}
            type="button"
            aria-label={btn.label}
            onPointerDown={() => setPressedKey(btn.id)}
            onPointerUp={() => setPressedKey(null)}
            onPointerLeave={() => setPressedKey(null)}
            onClick={() => {
              if (btn.id === "action") {
                setSilentMode((p) => !p);
                flashIsland(silentMode ? "Âm thanh Bật" : "Im lặng");
              } else {
                flashIsland(btn.id === "volup" ? "Âm lượng 85%" : "Âm lượng 65%");
              }
            }}
            className="absolute z-20 w-[3.5px] rounded-[2px] cursor-pointer"
            style={{
              top: btn.top,
              height: btn.h,
              left: pressedKey === btn.id ? -1.5 : -3,
              background: `linear-gradient(90deg, ${finish.b}, ${finish.a} 50%, ${finish.b})`,
              boxShadow: `inset 1px 0 1px ${finish.c}66, -1px 0 2px rgba(0,0,0,0.55)`,
              transition: "left 80ms",
            }}
          />
        ))}

        {/* Right Titanium Hardware Keys (Power & Camera Control) */}
        <button
          type="button"
          aria-label="Nút nguồn"
          onPointerDown={() => setPressedKey("power")}
          onPointerUp={() => setPressedKey(null)}
          onPointerLeave={() => setPressedKey(null)}
          onClick={() => {
            setScreenDimmed((prev) => !prev);
            flashIsland(screenDimmed ? "Đã mở khóa Gold" : "Chế độ khóa");
          }}
          className="absolute z-20 w-[3.5px] rounded-[2px] cursor-pointer"
          style={{
            top: "29%",
            height: 64,
            right: pressedKey === "power" ? -1.5 : -3,
            background: `linear-gradient(90deg, ${finish.b}, ${finish.a} 50%, ${finish.b})`,
            boxShadow: `inset -1px 0 1px ${finish.c}66, 1px 0 2px rgba(0,0,0,0.55)`,
            transition: "right 80ms",
          }}
        />
        <button
          type="button"
          aria-label="Nút chụp nhanh Locket"
          onClick={() => {
            setScreenDimmed(false);
            setPhoneTab("locket");
            setActiveIdx((prev) => (prev + 1) % LOCKET_MOMENTS.length);
            flashIsland("Chụp Locket HD");
          }}
          className="absolute right-[-1px] top-[62%] z-20 h-[34px] w-[4px] rounded-[2px] cursor-pointer"
          style={{
            background: `linear-gradient(90deg, ${finish.b}, ${finish.a})`,
            boxShadow: `inset -1px 0 1px ${finish.c}66`,
          }}
        />

        {/* Layer 1: Machined Titanium Outer Shell */}
        <div
          className="absolute inset-0 rounded-[48px]"
          style={{
            background: `linear-gradient(135deg, ${finish.a} 0%, ${finish.b} 32%, ${finish.a} 54%, ${finish.b} 76%, ${finish.a} 100%)`,
            boxShadow: `0 38px 86px -22px rgba(0,0,0,0.88), 0 0 0 0.5px ${finish.c}55, inset 0 0 0 1.5px ${finish.c}66`,
          }}
        />

        {/* Antenna bands */}
        {[
          { left: "26%", side: "top" as const },
          { left: "73%", side: "top" as const },
          { left: "26%", side: "bottom" as const },
          { left: "73%", side: "bottom" as const },
        ].map((band, i) => (
          <div
            key={`${band.side}-${i}`}
            aria-hidden="true"
            className="pointer-events-none absolute h-[6px] w-[2px]"
            style={{
              left: band.left,
              [band.side]: 0,
              background: finish.antenna,
            }}
          />
        ))}

        {/* Layer 2: Obsidian Glass Inner Bezel */}
        <div
          className="absolute inset-[5px] rounded-[43px] bg-black"
          style={{ boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.06)" }}
        />

        {/* Layer 3: iPhone 18 Pro Interactive Display */}
        <div
          className="absolute inset-[10px] flex flex-col justify-between overflow-hidden rounded-[38px] bg-[#090a0d] p-3 text-white"
          style={{
            backgroundImage: screenDimmed
              ? "none"
              : "linear-gradient(180deg, rgba(8,9,13,0.42) 0%, rgba(8,9,13,0.78) 100%), url('/assets/iphone18-wallpaper.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          {/* Specular diagonal glass reflection */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-30 rounded-[38px]"
            style={{
              background:
                "linear-gradient(115deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.02) 32%, transparent 56%)",
            }}
          />

          {/* Top Status Bar & 35% Smaller Dynamic Island (iOS 26 spec) */}
          <div className="relative z-20 flex items-center justify-between px-1.5 pt-0.5">
            <span className="font-mono-num text-[10px] font-bold tracking-tight text-white/90">
              09:41
            </span>

            <motion.div
              layout
              className="flex min-w-[74px] items-center justify-center gap-1.5 rounded-full bg-black px-2.5 py-1 ring-1 ring-white/10"
            >
              {islandBanner ? (
                <span className="font-mono-num text-[9px] font-bold text-[var(--accent)]">
                  {islandBanner}
                </span>
              ) : (
                <>
                  <span className="eq-bars eq-bars-sm" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </span>
                  <CrownSimple
                    size={10}
                    weight="fill"
                    className="text-[var(--accent)]"
                  />
                </>
              )}
            </motion.div>

            <span className="font-mono-num text-[10px] font-bold text-[var(--accent)]">
              5G
            </span>
          </div>

          {screenDimmed ? (
            <button
              type="button"
              onClick={() => setScreenDimmed(false)}
              className="relative z-20 flex flex-1 flex-col items-center justify-center gap-2 text-center cursor-pointer"
            >
              <p className="font-display text-4xl font-extrabold tracking-tight text-white/85">
                09:41
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-1 text-[10px] font-bold text-[var(--accent)]">
                <CrownSimple size={11} weight="fill" />
                Chạm để mở iPhone
              </span>
            </button>
          ) : (
            <div className="relative z-20 my-1.5 flex flex-1 flex-col justify-between gap-2">
              {phoneTab === "locket" && (
                <>
                  {/* Auto-rotating progress indicators */}
                  <div className="flex items-center justify-between px-1">
                    <span className="inline-flex items-center gap-1 font-mono-num text-[9px] font-bold uppercase tracking-[0.14em] text-[var(--accent)]">
                      <CrownSimple size={10} weight="fill" />
                      Locket Gold
                    </span>
                    <div className="flex items-center gap-1">
                      {LOCKET_MOMENTS.map((item, idx) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveIdx(idx)}
                          aria-label={`Xem khoảnh khắc ${item.sender}`}
                          className="relative h-1 w-6 overflow-hidden rounded-full bg-white/20 cursor-pointer"
                        >
                          {idx === activeIdx && (
                            <motion.span
                              key={`bar-${activeIdx}-${paused}`}
                              initial={{ width: "0%" }}
                              animate={{ width: paused ? "55%" : "100%" }}
                              transition={{
                                duration: paused ? 0.2 : CYCLE_MS / 1000,
                                ease: "linear",
                              }}
                              className="block h-full rounded-full bg-[var(--accent)]"
                            />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Opened Locket App Photo Frame */}
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={moment.id}
                      initial={{ opacity: 0, scale: 0.96, y: 6 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96, y: -6 }}
                      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                      className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[22px] border border-[var(--accent-border)] p-3"
                      style={{ background: moment.backdrop }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 font-mono-num text-[10px] font-medium text-white backdrop-blur-sm">
                          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                          {moment.sender}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent)] px-2 py-0.5 font-mono-num text-[9px] font-extrabold text-[#09090b]">
                          GOLD
                        </span>
                      </div>

                      <div className="my-auto flex flex-col items-center py-2 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-[18px] border border-white/20 bg-black/30 backdrop-blur-md shadow-lg">
                          {moment.accentKind === "spotify" ? (
                            <SpotifyLogoMark size={30} />
                          ) : moment.accentKind === "youtube" ? (
                            <YouTubeNoAdMark size={30} />
                          ) : (
                            <LocketLogoMark size={30} />
                          )}
                        </div>
                        <span className="mt-2.5 inline-flex items-center gap-1 rounded-full border border-white/20 bg-black/45 px-2.5 py-0.5 font-mono-num text-[9.5px] font-medium text-white/90">
                          <ImageIcon size={10} weight="fill" />
                          {moment.tag}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 rounded-[14px] border border-white/15 bg-black/45 px-2.5 py-1.5 backdrop-blur-md">
                        <p className="truncate text-[11px] font-semibold text-white">
                          {moment.caption}
                        </p>
                        <button
                          type="button"
                          aria-label="Thả tim khoảnh khắc"
                          onClick={() => setHeartPulseKey((k) => k + 1)}
                          className="relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] cursor-pointer"
                        >
                          <motion.span
                            key={heartPulseKey}
                            initial={{ scale: 0.7 }}
                            animate={{ scale: [1.35, 1] }}
                            transition={{
                              type: "spring",
                              stiffness: 420,
                              damping: 18,
                            }}
                          >
                            <Heart size={12} weight="fill" />
                          </motion.span>
                        </button>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </>
              )}

              {phoneTab === "homescreen" && (
                <div className="flex flex-1 flex-col justify-center gap-3 px-0.5">
                  <div className="rounded-[22px] border border-[var(--accent-border)] bg-black/55 p-3 backdrop-blur-md">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-[9px] font-bold uppercase text-[var(--accent)]">
                        Widget iPhone
                      </span>
                      <LocketLogoMark size={16} />
                    </div>
                    <p className="mt-2 font-display text-xs font-bold text-white">
                      {moment.caption}
                    </p>
                    <p className="mt-0.5 text-[10px] text-white/70">
                      Từ {moment.sender} · {moment.time}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    {[
                      { name: "Locket", comp: <LocketLogoMark size={32} /> },
                      { name: "Spotify", comp: <SpotifyLogoMark size={32} /> },
                      { name: "YouTube", comp: <YouTubeNoAdMark size={32} /> },
                    ].map((app) => (
                      <button
                        key={app.name}
                        type="button"
                        onClick={() =>
                          setPhoneTab(
                            app.name === "Spotify" ? "spotify" : "locket"
                          )
                        }
                        className="flex flex-col items-center gap-1 rounded-xl bg-white/[0.06] py-2 hover:bg-white/[0.14] cursor-pointer"
                      >
                        {app.comp}
                        <span className="text-[9.5px] font-semibold text-white/85">
                          {app.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {phoneTab === "spotify" && (
                <div className="flex flex-1 flex-col justify-between rounded-[22px] border border-[var(--spotify-border)] bg-black/65 p-3.5 backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <SpotifyLogoMark size={26} />
                    <span className="rounded-full bg-[var(--spotify-soft)] px-2 py-0.5 font-mono-num text-[9px] font-bold text-[var(--spotify)]">
                      FREE TRONG DNS
                    </span>
                  </div>
                  <div className="my-auto text-center">
                    <p className="font-display text-sm font-bold text-white">
                      Không quảng cáo Spotify
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-white/75">
                      Cài 1 lần hồ sơ DNS Safari — mở sẵn cả Locket Gold, Spotify
                      Premium và YouTube phát nền.
                    </p>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-[10px] font-semibold text-[var(--ok)]">
                    <CheckCircle size={13} weight="fill" />
                    <span>Hoạt động trên iPhone &amp; iPad</span>
                  </div>
                </div>
              )}

              {/* Bottom iOS 26 Liquid Glass App Switcher Dock */}
              <div className="flex items-center justify-around rounded-[20px] border border-white/15 bg-black/55 p-1.5 backdrop-blur-md">
                {(
                  [
                    { id: "locket", label: "Locket" },
                    { id: "homescreen", label: "Widget" },
                    { id: "spotify", label: "Spotify" },
                  ] as const
                ).map((item) => {
                  const active = phoneTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setPhoneTab(item.id)}
                      className={`rounded-full px-3 py-1 text-[10px] font-bold transition-colors cursor-pointer ${
                        active
                          ? "bg-[var(--accent)] text-[#09090b]"
                          : "text-white/75 hover:text-white"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Home Indicator */}
          <div
            aria-hidden="true"
            className="relative z-20 mx-auto h-1 w-24 rounded-full bg-white/35"
          />
        </div>
      </div>
    </div>
  );
}
