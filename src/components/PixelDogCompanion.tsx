"use client";

// SPDX-License-Identifier: MIT
// Interactive single Pixel Shiba companion adapted from broamstuck-cybr/broamstuck-cybr/docs/pixel-dog.js.

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  CrownSimple,
  MoonStars,
  ShoppingBag,
  Sparkle,
  SunHorizon,
} from "@phosphor-icons/react";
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
  | "nap";

export interface DogSignal {
  type: "cart-add" | "modal-open" | "paid-success" | "perk-click";
  seq: number;
}

interface PixelDogCompanionProps {
  signal: DogSignal | null;
  modalOpen: boolean;
  onGuidePricing: () => void;
  onOpenCart: () => void;
  onNotify: (msg: string) => void;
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
  switch (mood) {
    case "trot": {
      const seq: DogFrameName[] = ["trot0", "trot1", "trot2", "trot3"];
      return seq[Math.floor(elapsed * 8.5) % seq.length];
    }
    case "run":
      return Math.floor(elapsed * 11) % 2 === 0 ? "run0" : "run1";
    case "sit": {
      const cycle = elapsed % 3.6;
      if (cycle > 3.25) return "sitBlink";
      return Math.floor(elapsed * 2.4) % 2 === 0 ? "sit0" : "sit1";
    }
    case "sitTilt":
      return "sitTilt";
    case "sitEar":
      return Math.floor(elapsed * 3.5) % 2 === 0 ? "sitEar" : "sit0";
    case "sniff":
      return Math.floor(elapsed * 5.2) % 2 === 0 ? "sniff0" : "sniff1";
    case "sneeze":
      return Math.floor(elapsed * 6) % 2 === 0 ? "sneeze0" : "sneeze1";
    case "stalk":
      return Math.floor(elapsed * 4.5) % 2 === 0 ? "stalk0" : "stalk1";
    case "pounce":
      return Math.floor(elapsed * 6.5) % 2 === 0 ? "pounce0" : "pounce1";
    case "bellyRoll": {
      const seq: DogFrameName[] = ["bellyRoll0", "bellyRoll1", "bellyRoll2", "bellyRoll1"];
      return seq[Math.floor(elapsed * 5.2) % seq.length];
    }
    case "scratchEar":
      return Math.floor(elapsed * 7.2) % 2 === 0 ? "scratchEar0" : "scratchEar1";
    case "yawnStretch":
      return elapsed % 2 < 1.1 ? "yawnStretch0" : "yawnStretch1";
    case "bow":
      return "bow";
    case "hop":
      return Math.floor(elapsed * 7.5) % 2 === 0 ? "hop" : "trot1";
    case "nap":
      return Math.floor(elapsed * 1.4) % 2 === 0 ? "nap0" : "nap1";
  }
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

export function PixelDogCompanion({
  signal,
  modalOpen,
  onGuidePricing,
  onOpenCart,
  onNotify,
}: PixelDogCompanionProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hitboxRef = useRef<HTMLButtonElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [sleeping, setSleeping] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState({ x: 120, y: 120 });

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
    sleeping: false,
    modalOpen: false,
    lastPoiId: "",
  });

  useEffect(() => {
    stateRef.current.sleeping = sleeping;
    if (sleeping) {
      stateRef.current.mood = "nap";
      stateRef.current.moodElapsed = 0;
      stateRef.current.moodDuration = 9999;
      stateRef.current.emote = "zzz";
      stateRef.current.emoteUntil = performance.now() + 9999999;
      stateRef.current.tx = window.innerWidth - 58;
      stateRef.current.ty = window.innerHeight - 44;
    } else {
      stateRef.current.mood = "yawnStretch";
      stateRef.current.moodElapsed = 0;
      stateRef.current.moodDuration = 1.6;
      stateRef.current.emote = "sparkle";
      stateRef.current.emoteUntil = performance.now() + 1800;
    }
  }, [sleeping]);

  useEffect(() => {
    stateRef.current.modalOpen = modalOpen;
    if (modalOpen && !stateRef.current.sleeping) {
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

    if (signal.type === "cart-add") {
      setSleeping(false);
      s.sleeping = false;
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
      setSleeping(false);
      s.sleeping = false;
      s.mood = "bellyRoll";
      s.moodElapsed = 0;
      s.moodDuration = 3.4;
      s.emote = "heart";
      s.emoteUntil = now + 3800;
      emitGoldSparks(s.x, s.y - 18, "gold");
    } else if (signal.type === "perk-click") {
      if (!s.sleeping) {
        s.mood = "hop";
        s.moodElapsed = 0;
        s.moodDuration = 1.1;
        s.emote = "sparkle";
        s.emoteUntil = now + 1500;
      }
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
      if (s.sleeping) {
        s.mood = "nap";
        s.moodElapsed = 0;
        s.moodDuration = 9999;
        s.emote = "zzz";
        s.emoteUntil = now + 9999999;
        return;
      }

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

      const roll = Math.random();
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
          { mood: "nap", dur: 4.5, emote: "zzz" },
        ];
        const chosen = idlePool[Math.floor(Math.random() * idlePool.length)];
        s.mood = chosen.mood;
        s.moodElapsed = 0;
        s.moodDuration = chosen.dur;
        if (chosen.emote) {
          s.emote = chosen.emote;
          s.emoteUntil = now + Math.min(2600, chosen.dur * 1000);
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      s.pointerX = e.clientX;
      s.pointerY = e.clientY;
      if (s.sleeping || s.modalOpen || reducedMotion) return;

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

        if (s.mood === "trot" || s.mood === "run" || s.mood === "stalk") {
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
        } else if (s.sleeping) {
          const cornerX = clamp(vw - 58, 48, vw - 48);
          const cornerY = clamp(vh - 44, 88, vh - 36);
          const dist = Math.hypot(cornerX - s.x, cornerY - s.y);
          if (dist > 10) {
            s.facingRight = cornerX >= s.x;
            const step = Math.min(dist, 125 * dt);
            s.x += ((cornerX - s.x) / dist) * step;
            s.y += ((cornerY - s.y) / dist) * step;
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

      // Subtle warm golden ground aura under paws
      const auraGrad = ctx.createRadialGradient(s.x, s.y + 1, 2, s.x, s.y + 1, 34);
      auraGrad.addColorStop(0, "rgba(245, 196, 61, 0.28)");
      auraGrad.addColorStop(0.55, "rgba(245, 196, 61, 0.08)");
      auraGrad.addColorStop(1, "rgba(245, 196, 61, 0)");
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 1, 32, 11, 0, 0, Math.PI * 2);
      ctx.fill();

      // Ground contact shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      ctx.beginPath();
      ctx.ellipse(s.x, s.y + 1, 20, 5.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const frameName = getFrameForMood(
        s.sleeping && Math.hypot(vw - 58 - s.x, vh - 44 - s.y) > 10 ? "trot" : s.mood,
        s.moodElapsed
      );
      const sprite = s.facingRight
        ? spriteRight[frameName]
        : spriteLeft[frameName];

      const hopLift =
        s.mood === "hop" || s.mood === "pounce"
          ? Math.abs(Math.sin(s.moodElapsed * Math.PI * 3.2)) * 10
          : 0;

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        sprite,
        Math.round(s.x - DRAW_W / 2),
        Math.round(s.y - DRAW_H + 8 - hopLift),
        DRAW_W,
        DRAW_H
      );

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

  const handlePetDog = useCallback(() => {
    const s = stateRef.current;
    const now = performance.now();
    if (s.sleeping) {
      setSleeping(false);
      s.sleeping = false;
    }
    s.mood = "bellyRoll";
    s.moodElapsed = 0;
    s.moodDuration = 2.4;
    s.emote = "heart";
    s.emoteUntil = now + 2600;
    emitGoldSparks(s.x, s.y - 22, "gold");

    const anchorX = clamp(s.x, 96, window.innerWidth - 96);
    const anchorY = clamp(s.y - DRAW_H - 14, 78, window.innerHeight - 84);
    setMenuAnchor({ x: anchorX, y: anchorY });
    setMenuOpen((prev) => !prev);
  }, []);

  const handleGuidePricing = useCallback(() => {
    const s = stateRef.current;
    setSleeping(false);
    s.sleeping = false;
    s.mood = "hop";
    s.moodElapsed = 0;
    s.moodDuration = 1.4;
    s.emote = "sparkle";
    s.emoteUntil = performance.now() + 2000;
    setMenuOpen(false);
    onGuidePricing();
    onNotify("Cún dẫn bạn tới bảng giá rồi nè");
  }, [onGuidePricing, onNotify]);

  const handleQuickCart = useCallback(() => {
    setMenuOpen(false);
    onOpenCart();
  }, [onOpenCart]);

  const handleToggleSleep = useCallback(() => {
    setMenuOpen(false);
    setSleeping((prev) => !prev);
  }, []);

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
        aria-label="Vuốt ve chú cún Locket"
        title="Bấm vuốt ve chú cún"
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
            <button
              type="button"
              onClick={handleGuidePricing}
              aria-label="Dẫn tới bảng giá"
              title="Dẫn tới bảng giá"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent)] transition-colors duration-200 hover:bg-[var(--accent)] hover:text-[var(--accent-fg)] cursor-pointer"
            >
              <CrownSimple size={18} weight="fill" />
            </button>
            <button
              type="button"
              onClick={handleQuickCart}
              aria-label="Mở giỏ hàng nhanh"
              title="Giỏ hàng"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.05] text-[var(--fg)] transition-colors duration-200 hover:bg-white/[0.12] hover:text-[var(--accent)] cursor-pointer"
            >
              <ShoppingBag size={18} weight="duotone" />
            </button>
            <button
              type="button"
              onClick={() => {
                const s = stateRef.current;
                s.mood = "pounce";
                s.moodElapsed = 0;
                s.moodDuration = 1.5;
                s.emote = "heart";
                s.emoteUntil = performance.now() + 2000;
                emitGoldSparks(s.x, s.y - 20, "gold");
                setMenuOpen(false);
              }}
              aria-label="Chơi cùng cún"
              title="Chơi cùng cún"
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.05] text-[var(--accent)] transition-colors duration-200 hover:bg-[var(--accent-soft)] cursor-pointer"
            >
              <Sparkle size={18} weight="fill" />
            </button>
            <button
              type="button"
              onClick={handleToggleSleep}
              aria-label={sleeping ? "Gọi cún dậy" : "Cho cún ngủ"}
              title={sleeping ? "Gọi cún dậy" : "Cho cún ngủ"}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-white/[0.05] text-[var(--fg-muted)] transition-colors duration-200 hover:bg-white/[0.12] hover:text-[var(--fg)] cursor-pointer"
            >
              {sleeping ? (
                <SunHorizon size={18} weight="duotone" />
              ) : (
                <MoonStars size={18} weight="duotone" />
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
