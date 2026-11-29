"use client";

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
}

function parseColorToRgb(colorStr: string): [number, number, number] {
  const trimmed = colorStr.trim();
  const hexMatch = /^#([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(trimmed);
  if (hexMatch) {
    return [
      parseInt(hexMatch[1], 16),
      parseInt(hexMatch[2], 16),
      parseInt(hexMatch[3], 16),
    ];
  }
  const rgbMatch = /rgba?\((\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(trimmed);
  if (rgbMatch) {
    return [
      Number(rgbMatch[1]),
      Number(rgbMatch[2]),
      Number(rgbMatch[3]),
    ];
  }
  return [245, 196, 61];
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

    const computed = getComputedStyle(document.documentElement);
    const [r, g, b] = parseColorToRgb(computed.getPropertyValue("--accent"));

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isVisible = true;
    const particles: EmberParticle[] = [];

    const seedParticles = () => {
      particles.length = 0;
      const count = width < 640 ? 22 : 38;
      for (let i = 0; i < count; i++) {
        const isStreak = i % 3 === 0;
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.35) * 0.22,
          vy: -(0.14 + Math.random() * 0.32),
          length: isStreak ? 14 + Math.random() * 24 : 0,
          size: isStreak ? 0.9 + Math.random() * 0.6 : 1 + Math.random() * 1.4,
          alpha: 0.14 + Math.random() * 0.34,
          phase: Math.random() * Math.PI * 2,
          isStreak,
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

    const drawFrame = (time: number, animate: boolean) => {
      ctx.clearRect(0, 0, width, height);

      for (const p of particles) {
        if (animate) {
          p.x += p.vx + Math.sin(time * 0.0005 + p.phase) * 0.08;
          p.y += p.vy;

          if (p.y < -36) {
            p.y = height + 24;
            p.x = Math.random() * width;
          }
          if (p.x < -24) p.x = width + 24;
          if (p.x > width + 24) p.x = -24;
        }

        const twinkle =
          0.65 + 0.35 * Math.sin(time * 0.0014 + p.phase);
        const a = p.alpha * twinkle;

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
        const entry = entries[0];
        isVisible = Boolean(entry?.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reducedMotion) {
        drawFrame(0, false);
      }
    });
    resizeObserver.observe(canvas);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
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
