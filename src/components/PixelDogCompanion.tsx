"use client";

// SPDX-License-Identifier: MIT

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  FacebookLogo,
  GithubLogo,
  TiktokLogo,
} from "@phosphor-icons/react";
import { CONTACT_CONFIG } from "@/lib/config";
import {
  DOG_EMOTES,
  DOG_EMOTE_SIZE,
  DOG_FRAMES,
  DOG_PALETTE,
  DOG_SPRITE_H,
  DOG_SPRITE_W,
  type DogEmoteName,
  type DogFrameName,
} from "@/lib/pixelDogSprites";
import { fireConfettiBurst } from "@/lib/confettiBurst";
import type { SeasonId } from "@/lib/season";
import { emitGoldSparks } from "./GoldSparkBurst";

type DogMood =
  | "trot"
  | "run"
  | "sit"
  | "sitTilt"
  | "sitEar"
  | "sniff"
  | "sneeze"
  | "stalk"
  | "pounce"
  | "bellyRoll"
  | "scratchEar"
  | "yawnStretch"
  | "bow"
  | "hop"
  | "sleigh"
  | "nap";

export interface DogSignal {
  type: "cart-add" | "modal-open" | "paid-success" | "perk-click";
  seq: number;
}

interface PixelDogCompanionProps {
  signal: DogSignal | null;
  modalOpen: boolean;
  season: SeasonId;
}

const PIXEL_SCALE = 2.15;
const DRAW_W = Math.round(DOG_SPRITE_W * PIXEL_SCALE);
const DRAW_H = Math.round(DOG_SPRITE_H * PIXEL_SCALE);
const EMOTE_DRAW = Math.round(DOG_EMOTE_SIZE * 2.1);

function bakeGrid(
  rows: readonly string[],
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
      const color = DOG_PALETTE[ch];
      if (!color) continue;
      ctx.fillStyle = color;
      ctx.fillRect(flipX ? width - 1 - x : x, y, 1, 1);
    }
  }
  return c;
}

function getFrameForMood(mood: DogMood, elapsed: number): DogFrameName {
  const safeElapsed = Number.isFinite(elapsed) && elapsed >= 0 ? elapsed : 0;
  switch (mood) {
    case "trot": {
      const seq: DogFrameName[] = ["trot0", "trot1", "trot2", "trot3"];
      return seq[Math.floor(safeElapsed * 8.5) % seq.length] ?? "trot0";
    }
    case "run":
      return Math.floor(safeElapsed * 11) % 2 === 0 ? "run0" : "run1";
    case "sit": {
      const cycle = safeElapsed % 3.6;
      if (cycle > 3.25) return "sitBlink";
      return Math.floor(safeElapsed * 2.4) % 2 === 0 ? "sit0" : "sit1";
    }
    case "sitTilt":
      return "sitTilt";
    case "sitEar":
      return Math.floor(safeElapsed * 3.5) % 2 === 0 ? "sitEar" : "sit0";
    case "sniff":
      return Math.floor(safeElapsed * 5.2) % 2 === 0 ? "sniff0" : "sniff1";
    case "sneeze":
      return Math.floor(safeElapsed * 6) % 2 === 0 ? "sneeze0" : "sneeze1";
    case "stalk":
      return Math.floor(safeElapsed * 4.5) % 2 === 0 ? "stalk0" : "stalk1";
    case "pounce":
      return Math.floor(safeElapsed * 6.5) % 2 === 0 ? "pounce0" : "pounce1";
    case "bellyRoll": {
      const seq: DogFrameName[] = ["bellyRoll0", "bellyRoll1", "bellyRoll2", "bellyRoll1"];
      return seq[Math.floor(safeElapsed * 5.2) % seq.length] ?? "bellyRoll0";
    }
    case "scratchEar":
      return Math.floor(safeElapsed * 7.2) % 2 === 0 ? "scratchEar0" : "scratchEar1";
    case "yawnStretch":
      return safeElapsed % 2 < 1.1 ? "yawnStretch0" : "yawnStretch1";
    case "bow":
      return "bow";
    case "hop":
      return Math.floor(safeElapsed * 7.5) % 2 === 0 ? "hop" : "trot1";
    case "sleigh":
      return "sit0";
    case "nap":
      return Math.floor(safeElapsed * 1.4) % 2 === 0 ? "nap0" : "nap1";
  }
}

function drawSantaHatOverlay(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  facingRight: boolean
) {
  const dir = facingRight ? 1 : -1;
  ctx.save();
  ctx.translate(Math.round(cx), Math.round(topY));
  ctx.fillStyle = "#DC2626";
  ctx.beginPath();
  ctx.moveTo(-10, 2);
  ctx.lineTo(dir * -5, -12);
  ctx.lineTo(dir * 12, -5);
  ctx.lineTo(9, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(-11, 0, 22, 4);
  ctx.beginPath();
  ctx.arc(dir * 12, -5, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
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
  ctx.fillStyle = "#FDE047";
  ctx.fillRect(-26, 2, 54, 4);
  ctx.fillRect(24, -4, 6, 8);
  ctx.fillRect(-16, -5, 4, 7);
  ctx.fillRect(14, -5, 4, 7);
  ctx.fillStyle = "#DC2626";
  ctx.fillRect(-23, -16, 44, 12);
  ctx.fillStyle = "#F59E0B";
  ctx.fillRect(-24, -18, 46, 3);
  ctx.restore();
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function PixelDogCompanion({
  signal,
  modalOpen,
  season,
}: PixelDogCompanionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitboxRef = useRef<HTMLButtonElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState({ x: 120, y: 120 });
  const seasonRef = useRef<SeasonId>(season);

  useEffect(() => {
    seasonRef.current = season;
  }, [season]);

  const stateRef = useRef({
    x: 112,
    y: 420,
    tx: 112,
    ty: 420,
    facingRight: true,
    mood: "sit" as DogMood,
    moodElapsed: 0,
    moodDuration: 2.8,
    emote: null as DogEmoteName | null,
    emoteUntil: 0,
    pointerX: -999,
    pointerY: -999,
    lastActivityAt: 0,
    modalOpen: false,
    lastPoiId: "",
    lastSleighAt: 0,
  });

  useEffect(() => {
    stateRef.current.modalOpen = modalOpen;
    if (modalOpen) {
      const s = stateRef.current;
      s.tx = clamp(window.innerWidth - 64, 54, window.innerWidth - 54);
      s.ty = clamp(window.innerHeight - 48, 86, window.innerHeight - 36);
      s.mood = "trot";
      s.moodElapsed = 0;
      s.moodDuration = 3.2;
      s.emote = "sparkle";
      s.emoteUntil = performance.now() + 2600;
    }
  }, [modalOpen]);

  useEffect(() => {
    if (!signal) return;
    const s = stateRef.current;
    const now = performance.now();
    s.lastActivityAt = now;

    if (signal.type === "cart-add") {
      const cartBtn = document.querySelector('[data-dog-poi="cart-btn"]');
      if (cartBtn) {
        const r = cartBtn.getBoundingClientRect();
        s.tx = clamp(r.left - 36, 54, window.innerWidth - 54);
        s.ty = clamp(r.bottom + 42, 92, window.innerHeight - 42);
      } else {
        s.tx = window.innerWidth - 96;
        s.ty = 112;
      }
      s.mood = "run";
      s.moodElapsed = 0;
      s.moodDuration = 3.2;
      s.emote = "heart";
      s.emoteUntil = now + 2800;
      emitGoldSparks(s.x, s.y - 16, "gold");
    } else if (signal.type === "paid-success") {
      s.mood = "bellyRoll";
      s.moodElapsed = 0;
      s.moodDuration = 3.4;
      s.emote = "heart";
      s.emoteUntil = now + 3800;
      emitGoldSparks(s.x, s.y - 18, "gold");
    } else if (signal.type === "perk-click") {
      s.mood = "hop";
      s.moodElapsed = 0;
      s.moodDuration = 1.1;
      s.emote = "sparkle";
      s.emoteUntil = now + 1500;
    }
  }, [signal]);

  useEffect(() => {
    if (!menuOpen) return;
    const timer = setTimeout(() => setMenuOpen(false), 6500);
    const onOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("[data-dog-ui='true']")) return;
      setMenuOpen(false);
    };
    window.addEventListener("pointerdown", onOutside);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("pointerdown", onOutside);
    };
  }, [menuOpen]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const spriteRight: Record<string, HTMLCanvasElement> = {};
    const spriteLeft: Record<string, HTMLCanvasElement> = {};
    for (const key of Object.keys(DOG_FRAMES) as DogFrameName[]) {
      spriteRight[key] = bakeGrid(DOG_FRAMES[key], DOG_SPRITE_W, DOG_SPRITE_H, false);
      spriteLeft[key] = bakeGrid(DOG_FRAMES[key], DOG_SPRITE_W, DOG_SPRITE_H, true);
    }

    const emoteBank: Record<string, HTMLCanvasElement> = {};
    for (const key of Object.keys(DOG_EMOTES) as DogEmoteName[]) {
      emoteBank[key] = bakeGrid(DOG_EMOTES[key], DOG_EMOTE_SIZE, DOG_EMOTE_SIZE, false);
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
      stateRef.current.x = clamp(stateRef.current.x, 48, Math.max(48, vw - 48));
      stateRef.current.y = clamp(stateRef.current.y, 88, Math.max(88, vh - 36));
    };

    const s = stateRef.current;
    s.x = clamp(vw - 96, 64, Math.max(64, vw - 64));
    s.y = clamp(vh - 68, 120, Math.max(120, vh - 48));
    s.tx = s.x;
    s.ty = s.y;
    resize();

    const pickVisiblePoi = (): { x: number; y: number; id: string } | null => {
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>("[data-dog-poi]")
      );
      const visible: { x: number; y: number; id: string }[] = [];

      for (const el of nodes) {
        const id = el.dataset.dogPoi || "";
        const rect = el.getBoundingClientRect();
        if (rect.width < 32 || rect.height < 24) continue;
        if (rect.bottom < 96 || rect.top > vh - 48) continue;

        const spotX = clamp(
          rect.left + rect.width * (0.25 + Math.random() * 0.5),
          56,
          vw - 56
        );
        const topSpot = rect.top - 10;
        const bottomSpot = rect.bottom + 20;
        const spotY =
          topSpot > 92 && topSpot < vh - 56
            ? topSpot
            : clamp(bottomSpot, 96, vh - 42);

        visible.push({ x: spotX, y: spotY, id });
      }

      if (visible.length === 0) return null;
      const filtered = visible.filter((v) => v.id !== s.lastPoiId);
      const pool = filtered.length > 0 ? filtered : visible;
      return pool[Math.floor(Math.random() * pool.length)];
    };

    const pickNextBehavior = (now: number) => {
      if (s.modalOpen) {
        const cornerX = clamp(vw - 64, 54, vw - 54);
        const cornerY = clamp(vh - 48, 96, vh - 36);
        if (Math.hypot(cornerX - s.x, cornerY - s.y) > 26) {
          s.tx = cornerX;
          s.ty = cornerY;
          s.mood = "trot";
          s.moodElapsed = 0;
          s.moodDuration = 3.5;
        } else {
          s.mood = Math.random() < 0.5 ? "sitTilt" : "sit";
          s.moodElapsed = 0;
          s.moodDuration = 3.5;
          s.emote = "sparkle";
          s.emoteUntil = now + 1800;
        }
        return;
      }

      if (s.lastActivityAt > 0 && now - s.lastActivityAt > 18000 && s.mood !== "nap") {
        s.mood = "nap";
        s.moodElapsed = 0;
        s.moodDuration = 8.5;
        s.emote = "zzz";
        s.emoteUntil = now + 8000;
        return;
      }

      const roll = Math.random();
      if (
        seasonRef.current === "christmas" &&
        now - s.lastSleighAt > 14000 &&
        roll < 0.42
      ) {
        s.lastSleighAt = now;
        s.mood = "sleigh";
        s.moodElapsed = 0;
        s.moodDuration = 6.2;
        s.emote = "sparkle";
        s.emoteUntil = now + 4500;
        const fromLeft = s.x < vw / 2;
        s.x = fromLeft ? -28 : vw + 28;
        s.tx = fromLeft ? vw + 48 : -48;
        s.ty = clamp(vh * 0.34, 120, vh - 160);
        s.y = s.ty;
        s.facingRight = fromLeft;
        return;
      }

      if (roll < 0.56) {
        const poi = pickVisiblePoi();
        if (poi) {
          s.tx = poi.x;
          s.ty = poi.y;
          s.lastPoiId = poi.id;
        } else {
          s.tx = clamp(72 + Math.random() * (vw - 144), 56, vw - 56);
          s.ty = clamp(120 + Math.random() * (vh - 184), 96, vh - 44);
        }
        const dist = Math.hypot(s.tx - s.x, s.ty - s.y);
        s.mood = dist > 340 ? "run" : "trot";
        s.moodElapsed = 0;
        s.moodDuration = clamp(dist / (s.mood === "run" ? 190 : 115) + 0.6, 1.4, 5.2);
        if (Math.random() < 0.35) {
          s.emote = "note";
          s.emoteUntil = now + 1500;
        }
      } else {
        const idlePool: { mood: DogMood; dur: number; emote?: DogEmoteName }[] = [
          { mood: "sniff", dur: 2.3, emote: "curious" },
          { mood: "sit", dur: 3.1 },
          { mood: "sitTilt", dur: 2.2, emote: "curious" },
          { mood: "sitEar", dur: 2.4 },
          { mood: "scratchEar", dur: 1.9 },
          { mood: "yawnStretch", dur: 2.1 },
          { mood: "bow", dur: 1.6, emote: "sparkle" },
          { mood: "sneeze", dur: 1.2, emote: "alert" },
          { mood: "nap", dur: 5.5, emote: "zzz" },
        ];
        const chosen = idlePool[Math.floor(Math.random() * idlePool.length)];
        s.mood = chosen.mood;
        s.moodElapsed = 0;
        s.moodDuration = chosen.dur;
        if (chosen.emote) {
          s.emote = chosen.emote;
          s.emoteUntil = now + Math.min(4800, chosen.dur * 1000);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      s.pointerX = e.clientX;
      s.pointerY = e.clientY;
      s.lastActivityAt = performance.now();
      if (s.modalOpen || reducedMotion) return;

      const dist = Math.hypot(e.clientX - s.x, e.clientY - s.y);
      if (dist < 130 && dist > 34 && s.mood !== "bellyRoll" && s.mood !== "hop") {
        s.facingRight = e.clientX >= s.x;
        if (s.mood === "nap") {
          s.mood = "sitEar";
          s.moodElapsed = 0;
          s.moodDuration = 2.0;
          s.emote = "alert";
          s.emoteUntil = performance.now() + 1400;
        }
      }
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!reducedMotion) {
        s.moodElapsed += dt;

        if (s.mood === "sleigh") {
          const speed = Math.max(210, (vw + 96) / 6.2);
          const dir = s.tx >= s.x ? 1 : -1;
          s.facingRight = dir > 0;
          s.x += dir * speed * dt;
          s.y = clamp(
            s.ty + Math.sin(s.moodElapsed * 3.1) * 28,
            100,
            vh - 64
          );
          if ((dir > 0 && s.x >= s.tx) || (dir < 0 && s.x <= s.tx)) {
            s.x = clamp(s.x, 56, vw - 56);
            s.mood = "hop";
            s.moodElapsed = 0;
            s.moodDuration = 1.4;
          }
        } else if (s.mood === "trot" || s.mood === "run" || s.mood === "stalk") {
          const dx = s.tx - s.x;
          const dy = s.ty - s.y;
          const dist = Math.hypot(dx, dy);
          const speed = s.mood === "run" ? 215 : s.mood === "stalk" ? 65 : 112;

          if (Math.abs(dx) > 2) {
            s.facingRight = dx >= 0;
          }

          if (dist > 8) {
            const step = Math.min(dist, speed * dt);
            s.x = clamp(s.x + (dx / dist) * step, 44, vw - 44);
            s.y = clamp(s.y + (dy / dist) * step, 88, vh - 34);
          } else {
            const arrivalPool: DogMood[] = ["sniff", "sitTilt", "bow", "sit"];
            s.mood = arrivalPool[Math.floor(Math.random() * arrivalPool.length)];
            s.moodElapsed = 0;
            s.moodDuration = 2.4;
            if (s.mood === "sniff") {
              s.emote = "curious";
              s.emoteUntil = now + 1800;
            } else if (s.mood === "bow") {
              s.emote = "sparkle";
              s.emoteUntil = now + 1600;
            }
          }
        }

        if (s.moodElapsed >= s.moodDuration) {
          pickNextBehavior(now);
        }
      } else {
        s.x = vw - 66;
        s.y = vh - 48;
        s.mood = "sit";
      }

      if (hitboxRef.current) {
        hitboxRef.current.style.transform = `translate3d(${(s.x - DRAW_W / 2).toFixed(1)}px, ${(s.y - DRAW_H + 8).toFixed(1)}px, 0)`;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, vw, vh);

      const auraGrad = ctx.createRadialGradient(s.x, s.y + 1, 2, s.x, s.y + 1, 34);
      auraGrad.addColorStop(0, "rgba(245, 196, 61, 0.28)");
      auraGrad.addColorStop(0.55, "rgba(245, 196, 61, 0.08)");
      auraGrad.addColorStop(1, "rgba(245, 196, 61, 0)");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 1, 32, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 1, 20, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const frameName = getFrameForMood(s.mood, s.moodElapsed);
      const sprite =
        (s.facingRight ? spriteRight[frameName] : spriteLeft[frameName]) ??
        spriteRight.sit0;

      const hopLift =
        s.mood === "hop" || s.mood === "pounce"
          ? Math.abs(Math.sin(s.moodElapsed * Math.PI * 3.2)) * 10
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

      if (seasonRef.current === "christmas") {
        drawSantaHatOverlay(ctx, s.x, drawY + 6, s.facingRight);
      }

      if (s.emote && now < s.emoteUntil) {
        const emoteImg = emoteBank[s.emote];
        if (emoteImg) {
          const bob = Math.sin(now * 0.007) * 3;
          ctx.drawImage(
            emoteImg,
            Math.round(s.x - EMOTE_DRAW / 2),
            Math.round(s.y - DRAW_H - EMOTE_DRAW + 6 - hopLift + bob),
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
      window.removeEventListener("pointermove", onPointerMove);
    };
  }, []);

  const handlePetDog = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      const s = stateRef.current;
      const now = performance.now();
      s.lastActivityAt = now;
      fireConfettiBurst(e.clientX, e.clientY, seasonRef.current);
      emitGoldSparks(s.x, s.y - 22, "gold");

      if (seasonRef.current === "christmas" && s.mood !== "sleigh") {
        s.lastSleighAt = now;
        s.mood = "sleigh";
        s.moodElapsed = 0;
        s.moodDuration = 6.2;
        const fromLeft = s.x < window.innerWidth / 2;
        s.tx = fromLeft ? window.innerWidth + 48 : -48;
        s.ty = clamp(s.y, 120, window.innerHeight - 140);
        s.facingRight = fromLeft;
        s.emote = "heart";
        s.emoteUntil = now + 2600;
      } else {
        s.mood = "bellyRoll";
        s.moodElapsed = 0;
        s.moodDuration = 2.4;
        s.emote = "heart";
        s.emoteUntil = now + 2600;
      }

      const halfW = Math.min(108, Math.floor(window.innerWidth / 2) - 12);
      const anchorX = clamp(s.x, halfW, window.innerWidth - halfW);
      const anchorY = clamp(s.y - DRAW_H - 14, 78, window.innerHeight - 84);
      setMenuAnchor({ x: anchorX, y: anchorY });
      setMenuOpen((prev) => !prev);
    },
    []
  );

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pixel-canvas pointer-events-none fixed inset-0 z-40"
      />

      <button
        ref={hitboxRef}
        type="button"
        data-dog-ui="true"
        onClick={handlePetDog}
        aria-label="Liên hệ qua chú cún Locket"
        title="Zalo · Facebook · TikTok · GitHub"
        style={{ width: DRAW_W, height: DRAW_H }}
        className="fixed left-0 top-0 z-40 rounded-full bg-transparent cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
      />

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            data-dog-ui="true"
            initial={{ opacity: 0, scale: 0.88, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 6 }}
            transition={{ type: "spring", stiffness: 460, damping: 28 }}
            style={{
              left: menuAnchor.x,
              top: menuAnchor.y,
            }}
            className="fixed z-50 flex -translate-x-1/2 -translate-y-full items-center gap-1 rounded-full border border-[var(--accent-border)] bg-[var(--surface-glass)] p-1.5 backdrop-blur-[16px] shadow-[var(--shadow-gold)]"
          >
            <a
              href={CONTACT_CONFIG.zaloUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Zalo"
              title="Zalo"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] transition-colors duration-200 hover:bg-[var(--accent)] hover:text-[var(--accent-fg)]"
            >
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M12 2.75C6.89 2.75 2.75 6.53 2.75 11.2c0 2.55 1.24 4.84 3.2 6.4l-.8 3.35 3.45-1.54c1.06.34 2.21.54 3.4.54 5.11 0 9.25-3.78 9.25-8.45S17.11 2.75 12 2.75Z"
                  fill="currentColor"
                  fillOpacity="0.2"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                />
                <path
                  d="M8.5 8.8h7l-7 5.6h7"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
            <a
              href={CONTACT_CONFIG.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              title="Facebook"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[var(--fg)] transition-colors duration-200 hover:bg-white/[0.14] hover:text-[var(--accent)]"
            >
              <FacebookLogo size={19} weight="fill" />
            </a>
            <a
              href={CONTACT_CONFIG.tiktokUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="TikTok"
              title="TikTok"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[var(--fg)] transition-colors duration-200 hover:bg-white/[0.14] hover:text-[var(--accent)]"
            >
              <TiktokLogo size={19} weight="fill" />
            </a>
            <a
              href={CONTACT_CONFIG.githubCreditUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              title="GitHub"
              onClick={() => setMenuOpen(false)}
              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[var(--fg)] transition-colors duration-200 hover:bg-white/[0.14] hover:text-[var(--accent)]"
            >
              <GithubLogo size={19} weight="fill" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
