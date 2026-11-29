"use client";

import { useEffect, useRef } from "react";

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
}

const SPARK_EVENT = "locket-gold-spark";

export function emitGoldSparks(x?: number, y?: number, variant: "gold" | "spotify" = "gold") {
  if (typeof window === "undefined") return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  window.dispatchEvent(
    new CustomEvent(SPARK_EVENT, {
      detail: {
        x: x ?? window.innerWidth * 0.5,
        y: y ?? window.innerHeight * 0.45,
        variant,
      },
    })
  );
}

export function GoldSparkBurst() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const particles: SparkParticle[] = [];
    let rafId = 0;
    let running = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life += 1;
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.14;
        p.vx *= 0.97;

        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        if (alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.45 + alpha * 0.55), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (particles.length > 0) {
        rafId = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const onSpark = (ev: Event) => {
      const { x, y, variant } = (
        ev as CustomEvent<{ x: number; y: number; variant: "gold" | "spotify" }>
      ).detail;
      const palette =
        variant === "spotify"
          ? ["#1DB954", "#6EE79A", "#F5F5F7"]
          : ["#F5C43D", "#FFE58F", "#FFF8D6", "#1DB954"];

      for (let i = 0; i < 20; i++) {
        const angle = (Math.PI * 2 * i) / 20 + (Math.random() - 0.5) * 0.35;
        const speed = 2.4 + Math.random() * 4.4;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 1.8,
          size: 1.8 + Math.random() * 2.4,
          life: 0,
          maxLife: 28 + Math.random() * 18,
          color: palette[i % palette.length],
        });
      }

      if (!running) {
        running = true;
        rafId = requestAnimationFrame(tick);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener(SPARK_EVENT, onSpark);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener(SPARK_EVENT, onSpark);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[75] h-full w-full"
    />
  );
}
