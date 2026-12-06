"use client";

// SPDX-License-Identifier: MIT

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Gift } from "@phosphor-icons/react";
import { fireConfettiBurst } from "@/lib/confettiBurst";
import {
  DOG_EMOTES,
  DOG_EMOTE_SIZE,
  DOG_PALETTE,
  type DogEmoteName,
} from "@/lib/pixelDogSprites";
import {
  SANTA_FRAMES,
  SANTA_PALETTE,
  SANTA_SPRITE_H,
  SANTA_SPRITE_W,
  type SantaFrameName,
} from "@/lib/pixelSantaSprites";
import type { SeasonId } from "@/lib/season";
import { emitGoldSparks } from "./GoldSparkBurst";

interface SeasonalCharactersProps {
  season: SeasonId;
  hidden: boolean;
}

type SantaMood = "walk" | "dash" | "wave" | "idle" | "hop" | "sleigh";

const PIXEL_SCALE = 2.2;
const DRAW_W = Math.round(SANTA_SPRITE_W * PIXEL_SCALE);
const DRAW_H = Math.round(SANTA_SPRITE_H * PIXEL_SCALE);
const EMOTE_DRAW = Math.round(DOG_EMOTE_SIZE * 2.1);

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

function bakeSprite(
  rows: readonly string[],
  palette: Readonly<Record<string, string>>,
  width: number,
  height: number,
  flipX = false
): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d");
  if (!ctx) return c;
  for (let y = 0; y < rows.length; y++) {
    const row = rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === ".") continue;
      const color = palette[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(flipX ? width - 1 - x : x, y, 1, 1);
    }
  }
  return c;
}

function drawPixelSleigh(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  facingRight: boolean
) {
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(baseY));
  if (!facingRight) ctx.scale(-1, 1);
  ctx.fillStyle = "#fde047";
  ctx.fillRect(-30, 2, 62, 4);
  ctx.fillRect(28, -5, 6, 9);
  ctx.fillRect(-18, -5, 4, 7);
  ctx.fillRect(16, -5, 4, 7);
  ctx.fillStyle = "#b91c1c";
  ctx.fillRect(-26, -18, 50, 14);
  ctx.fillStyle = "#f4a23a";
  ctx.fillRect(-27, -20, 52, 3);
  ctx.fillStyle = "#2b150c";
  ctx.fillRect(-27, -21, 52, 1);
  ctx.restore();
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getSantaFrame(
  season: SeasonId,
  mood: SantaMood,
  elapsed: number
): SantaFrameName {
  const t = Number.isFinite(elapsed) && elapsed >= 0 ? elapsed : 0;
  if (season === "tet") return Math.floor(t * 3.5) % 2 === 0 ? "tet0" : "tet1";
  if (season === "halloween")
    return Math.floor(t * 2.8) % 2 === 0 ? "ghost0" : "ghost1";

  switch (mood) {
    case "walk": {
      const seq: SantaFrameName[] = ["walk0", "walk1", "walk2", "walk3"];
      return seq[Math.floor(t * 7.5) % seq.length] ?? "walk0";
    }
    case "dash": {
      const seq: SantaFrameName[] = ["walk0", "walk2"];
      return seq[Math.floor(t * 11) % seq.length] ?? "walk0";
    }
    case "wave":
      return Math.floor(t * 4.2) % 2 === 0 ? "wave0" : "wave1";
    case "hop":
    case "sleigh":
      return "hop0";
    case "idle":
    default:
      return Math.floor(t * 2.2) % 4 === 3 ? "idle1" : "idle0";
  }
}

export function SeasonalCharacters({
  season,
  hidden,
}: SeasonalCharactersProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitboxRef = useRef<HTMLButtonElement | null>(null);
  const [quip, setQuip] = useState<string | null>(null);
  const [quipPos, setQuipPos] = useState({ x: 80, y: 120 });
  const [giftCount, setGiftCount] = useState(0);

  const seasonRef = useRef<SeasonId>(season);
  const hiddenRef = useRef<boolean>(hidden);

  useEffect(() => {
    seasonRef.current = season;
  }, [season]);

  useEffect(() => {
    hiddenRef.current = hidden;
  }, [hidden]);

  const stateRef = useRef({
    x: 56,
    y: 520,
    tx: 56,
    ty: 520,
    facingRight: true,
    mood: "wave" as SantaMood,
    moodElapsed: 0,
    moodDuration: 3.4,
    emote: "sparkle" as DogEmoteName | null,
    emoteUntil: 0,
    lastSleighAt: 0,
  });

  useEffect(() => {
    if (season === "normal") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const spriteRight: Record<string, HTMLCanvasElement> = {};
    const spriteLeft: Record<string, HTMLCanvasElement> = {};
    for (const key of Object.keys(SANTA_FRAMES) as SantaFrameName[]) {
      spriteRight[key] = bakeSprite(
        SANTA_FRAMES[key],
        SANTA_PALETTE,
        SANTA_SPRITE_W,
        SANTA_SPRITE_H,
        false
      );
      spriteLeft[key] = bakeSprite(
        SANTA_FRAMES[key],
        SANTA_PALETTE,
        SANTA_SPRITE_W,
        SANTA_SPRITE_H,
        true
      );
    }

    const emoteBank: Record<string, HTMLCanvasElement> = {};
    for (const key of Object.keys(DOG_EMOTES) as DogEmoteName[]) {
      emoteBank[key] = bakeSprite(
        DOG_EMOTES[key],
        DOG_PALETTE,
        DOG_EMOTE_SIZE,
        DOG_EMOTE_SIZE,
        false
      );
    }

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = Math.round(vw * dpr);
      canvas.height = Math.round(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      stateRef.current.x = clamp(stateRef.current.x, 44, Math.max(44, vw - 44));
      stateRef.current.y = clamp(stateRef.current.y, 96, Math.max(96, vh - 36));
    };

    const s = stateRef.current;
    s.x = 58;
    s.y = clamp(vh - 76, 120, Math.max(120, vh - 46));
    s.tx = s.x;
    s.ty = s.y;
    resize();

    const pickNextBehavior = (now: number) => {
      const bottomMinY = Math.max(120, vh - 74);
      const bottomMaxY = Math.max(120, vh - 30);
      const roll = Math.random();
      if (
        seasonRef.current === "christmas" &&
        now - s.lastSleighAt > 17000 &&
        roll < 0.36
      ) {
        s.lastSleighAt = now;
        s.mood = "sleigh";
        s.moodElapsed = 0;
        s.moodDuration = 6.4;
        s.emote = "sparkle";
        s.emoteUntil = now + 4500;
        const fromLeft = s.x < vw / 2;
        s.x = fromLeft ? -32 : vw + 32;
        s.tx = fromLeft ? vw + 48 : -48;
        s.ty = clamp(vh - 54, bottomMinY, bottomMaxY);
        s.y = s.ty;
        s.facingRight = fromLeft;
        return;
      }

      if (roll < 0.62) {
        const floorY = clamp(bottomMinY + Math.random() * (bottomMaxY - bottomMinY), bottomMinY, bottomMaxY);
        const edgeSide = Math.random() < 0.5;
        s.tx = edgeSide
          ? clamp(48 + Math.random() * Math.min(220, vw * 0.28), 44, vw - 44)
          : clamp(vw - 48 - Math.random() * Math.min(220, vw * 0.28), 44, vw - 44);
        s.ty = floorY;
        const dist = Math.hypot(s.tx - s.x, s.ty - s.y);
        s.mood = dist > 320 ? "dash" : "walk";
        s.moodElapsed = 0;
        s.moodDuration = clamp(dist / (s.mood === "dash" ? 175 : 95) + 0.6, 1.8, 5.6);
        if (Math.random() < 0.4) {
          s.emote = "note";
          s.emoteUntil = now + 1800;
        }
      } else {
        s.mood = Math.random() < 0.6 ? "wave" : "idle";
        s.moodElapsed = 0;
        s.moodDuration = 2.8 + Math.random() * 1.4;
        if (s.mood === "wave") {
          s.emote = "heart";
          s.emoteUntil = now + 1800;
        }
      }
    };

    window.addEventListener("resize", resize);
    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      if (hiddenRef.current || seasonRef.current === "normal") {
        if (hitboxRef.current) {
          hitboxRef.current.style.pointerEvents = "none";
          hitboxRef.current.style.opacity = "0";
        }
        rafId = requestAnimationFrame(frame);
        return;
      }

      if (hitboxRef.current) {
        hitboxRef.current.style.pointerEvents = "auto";
        hitboxRef.current.style.opacity = "1";
      }

      if (!reducedMotion) {
        s.moodElapsed += dt;

        if (s.mood === "sleigh") {
          const speed = Math.max(200, (vw + 96) / 6.4);
          const dir = s.tx >= s.x ? 1 : -1;
          s.facingRight = dir > 0;
          s.x += dir * speed * dt;
          s.y = clamp(
            s.ty + Math.sin(s.moodElapsed * 3.0) * 14,
            Math.max(120, vh - 76),
            Math.max(120, vh - 28)
          );
          if ((dir > 0 && s.x >= s.tx) || (dir < 0 && s.x <= s.tx)) {
            s.x = clamp(s.x, 54, vw - 54);
            s.y = clamp(vh - 70, 120, vh - 40);
            s.mood = "wave";
            s.moodElapsed = 0;
            s.moodDuration = 2.6;
          }
        } else if (s.mood === "walk" || s.mood === "dash") {
          const dx = s.tx - s.x;
          const dy = s.ty - s.y;
          const dist = Math.hypot(dx, dy);
          const speed = s.mood === "dash" ? 175 : 95;
          if (Math.abs(dx) > 2) s.facingRight = dx >= 0;

          if (dist > 8) {
            const step = Math.min(dist, speed * dt);
            s.x = clamp(s.x + (dx / dist) * step, 44, vw - 44);
            s.y = clamp(s.y + (dy / dist) * step, 96, vh - 36);
          } else {
            s.mood = "wave";
            s.moodElapsed = 0;
            s.moodDuration = 2.6;
            s.emote = "sparkle";
            s.emoteUntil = now + 1700;
          }
        }

        if (s.moodElapsed >= s.moodDuration) {
          pickNextBehavior(now);
        }
      } else {
        s.x = 56;
        s.y = vh - 56;
        s.mood = "wave";
      }

      if (hitboxRef.current) {
        hitboxRef.current.style.transform = `translate3d(${(s.x - DRAW_W / 2).toFixed(1)}px, ${(s.y - DRAW_H + 8).toFixed(1)}px, 0)`;
      }

      const aura = ctx.createRadialGradient(s.x, s.y + 1, 2, s.x, s.y + 1, 36);
      aura.addColorStop(0, "rgba(245, 196, 61, 0.25)");
      aura.addColorStop(0.55, "rgba(239, 68, 68, 0.08)");
      aura.addColorStop(1, "rgba(245, 196, 61, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 1, 34, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 1, 21, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const frameName = getSantaFrame(seasonRef.current, s.mood, s.moodElapsed);
      const sprite =
        (s.facingRight ? spriteRight[frameName] : spriteLeft[frameName]) ??
        spriteRight.idle0;

      const hopLift =
        s.mood === "hop"
          ? Math.abs(Math.sin(s.moodElapsed * Math.PI * 3.2)) * 12
          : s.mood === "sleigh"
            ? Math.sin(s.moodElapsed * 5.2) * 3
            : 0;

      const drawY = Math.round(s.y - DRAW_H + 8 - hopLift);
      ctx.imageSmoothingEnabled = false;
      if (sprite && sprite.width > 0) {
        ctx.drawImage(
          sprite,
          Math.round(s.x - DRAW_W / 2),
          drawY,
          DRAW_W,
          DRAW_H
        );
      }

      if (s.mood === "sleigh") {
        drawPixelSleigh(ctx, s.x, s.y + 8 - hopLift, s.facingRight);
      }

      if (s.emote && now < s.emoteUntil) {
        const emoteImg = emoteBank[s.emote];
        if (emoteImg) {
          const bob = Math.sin(now * 0.007) * 3;
          ctx.drawImage(
            emoteImg,
            Math.round(s.x - EMOTE_DRAW / 2),
            Math.round(drawY - EMOTE_DRAW + 4 + bob),
            EMOTE_DRAW,
            EMOTE_DRAW
          );
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [season]);

  useEffect(() => {
    if (!quip) return;
    const t = window.setTimeout(() => setQuip(null), 3200);
    return () => window.clearTimeout(t);
  }, [quip]);

  const handleCharacterClick = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const s = stateRef.current;
      const now = performance.now();
      fireConfettiBurst(e.clientX, e.clientY, season);
      emitGoldSparks(s.x, s.y - 24, "gold");

      s.mood = "hop";
      s.moodElapsed = 0;
      s.moodDuration = 1.6;
      s.emote = "heart";
      s.emoteUntil = now + 2600;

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
      setQuipPos({
        x: clamp(s.x, 120, window.innerWidth - 120),
        y: clamp(s.y - DRAW_H - 12, 82, window.innerHeight - 90),
      });
    },
    [season]
  );

  if (season === "normal") return null;

  const ariaLabel =
    season === "christmas"
      ? "Ông già Noel LocketChill — Bấm để tung quà"
      : season === "tet"
        ? "Lì xì may mắn — Bấm để mở pháo hoa"
        : "Bé ma Halloween — Bấm để tung kẹo";

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pixel-canvas pointer-events-none fixed inset-0 z-30"
      />
      <button
        ref={hitboxRef}
        type="button"
        onClick={handleCharacterClick}
        aria-label={ariaLabel}
        style={{ width: DRAW_W, height: DRAW_H }}
        className="fixed left-0 top-0 z-30 rounded-full bg-transparent cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      />

      <AnimatePresence>
        {quip && !hidden && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4 }}
            style={{ left: quipPos.x, top: quipPos.y }}
            className="pointer-events-none fixed z-50 w-[210px] -translate-x-1/2 -translate-y-full rounded-2xl border border-[var(--accent-border)] bg-[var(--surface-glass)] px-3 py-2 text-xs font-semibold text-[var(--fg)] shadow-[var(--shadow-gold)] backdrop-blur-md"
          >
            <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
              <Gift size={13} weight="fill" />
              <span>Quà #{giftCount}</span>
            </span>
            <p className="mt-0.5 leading-snug text-[var(--fg)]">{quip}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
