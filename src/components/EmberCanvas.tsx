"use client";

/*
 * Interactive Constellation Ember Field + Subtle Cross-Beam Ribbons
 * Inspired by ThreeUI constellation-field, emberline, and cross-beam.
 */

import { useEffect, useRef } from "react";

interface EmberParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  length: number;
  size: number;
  alpha: number;
  phase: number;
  isStreak: boolean;
  isGreen: boolean;
}

export function EmberCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    const pointer = { x: -9999, y: -9999 };
    const particles: EmberParticle[] = [];

    const seedParticles = () => {
      particles.length = 0;
      const count = width < 640 ? 24 : 46;
      for (let i = 0; i < count; i++) {
        const isStreak = i % 4 === 0;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.28,
          vy: -(0.12 + Math.random() * 0.28),
          length: isStreak ? 16 + Math.random() * 24 : 0,
          size: isStreak ? 0.9 + Math.random() * 0.6 : 1.1 + Math.random() * 1.5,
          alpha: 0.16 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2,
          isStreak,
          isGreen: i % 9 === 0,
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedParticles();
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    };

    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    const drawFrame = (time: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (animate) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 14400 && distSq > 1) {
            const force = (1 - Math.sqrt(distSq) / 120) * 0.65;
            p.x += (dx / Math.sqrt(distSq)) * force;
            p.y += (dy / Math.sqrt(distSq)) * force;
          }

          p.x += p.vx + Math.sin(time * 0.0005 + p.phase) * 0.09;
          p.y += p.vy;

          if (p.y < -36) {
            p.y = height + 24;
            p.x = Math.random() * width;
          }
          if (p.x < -24) p.x = width + 24;
          if (p.x > width + 24) p.x = -24;
        }

        const [r, g, b] = p.isGreen ? [29, 185, 84] : [245, 196, 61];
        const twinkle = 0.65 + 0.35 * Math.sin(time * 0.0014 + p.phase);
        const a = p.alpha * twinkle;

        if (!p.isStreak && width >= 640) {
          for (let j = i + 1; j < particles.length; j++) {
            const q = particles[j];
            if (q.isStreak) continue;
            const ldx = p.x - q.x;
            const ldy = p.y - q.y;
            const d2 = ldx * ldx + ldy * ldy;
            if (d2 < 9600) {
              const linkAlpha = (1 - Math.sqrt(d2) / 98) * 0.09;
              ctx.strokeStyle = `rgba(245, 196, 61, ${linkAlpha.toFixed(3)})`;
              ctx.lineWidth = 0.7;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
        }

        if (p.isStreak) {
          const grad = ctx.createLinearGradient(
            p.x,
            p.y,
            p.x - p.vx * 18,
            p.y + p.length
          );
          grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`);
          grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = p.size;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 18, p.y + p.length);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    resize();

    if (reducedMotion) {
      drawFrame(0, false);
    } else {
      const loop = (now: number) => {
        if (isVisible) {
          drawFrame(now, true);
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.01 }
    );
    observer.observe(canvas);

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
