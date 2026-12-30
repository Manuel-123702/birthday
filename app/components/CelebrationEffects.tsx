"use client";

import { useEffect, useRef } from "react";

export type CelebrationKind = "confetti" | "fireworks" | "hearts" | "petals";

export interface CelebrationBurstDetail {
  originX?: number;
  originY?: number;
  kind?: CelebrationKind;
  count?: number;
}

export function triggerCelebrationBurst(detail: CelebrationBurstDetail = {}) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<CelebrationBurstDetail>("besto-celebration-burst", {
      detail,
    })
  );
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  gravity: number;
  drag: number;
  rotation: number;
  spin: number;
  wobble: number;
  shape: "rect" | "circle" | "star" | "heart" | "petal";
}

// Vibrant feminine luxury palette + emerald jewel + champagne gold
const PALETTE = [
  "#f497b8", // blush rose
  "#e66796", // petal pink
  "#c79ef2", // soft lavender
  "#f6d992", // champagne gold
  "#189e85", // emerald jewel
  "#fff7fa", // pearl ivory
  "#f7c59f", // peach gold
];

function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
) {
  ctx.beginPath();
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2;
    ctx.lineTo(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
    const mid = angle + Math.PI / 4;
    ctx.lineTo(x + Math.cos(mid) * (r * 0.36), y + Math.sin(mid) * (r * 0.36));
  }
  ctx.closePath();
  ctx.fill();
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  const s = size * 0.62;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.35);
  ctx.bezierCurveTo(x, y - s * 0.3, x - s, y - s * 0.3, x - s, y + s * 0.35);
  ctx.bezierCurveTo(x - s, y + s * 0.9, x, y + s * 1.35, x, y + s * 1.65);
  ctx.bezierCurveTo(x, y + s * 1.35, x + s, y + s * 0.9, x + s, y + s * 0.35);
  ctx.bezierCurveTo(x + s, y - s * 0.3, x, y - s * 0.3, x, y + s * 0.35);
  ctx.closePath();
  ctx.fill();
}

function drawPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  ctx.beginPath();
  ctx.ellipse(x, y, size * 0.85, size * 0.45, 0.3, 0, Math.PI * 2);
  ctx.fill();
}

export default function CelebrationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    let particles: Particle[] = [];
    let rafId = 0;
    let width = 0;
    let height = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const spawnBurst = (detail: CelebrationBurstDetail) => {
      if (motionQuery.matches) return;
      const kind = detail.kind ?? "confetti";
      const ox = (detail.originX ?? 0.5) * width;
      const oy = (detail.originY ?? 0.45) * height;
      const count = detail.count ?? (kind === "fireworks" ? 80 : 60);

      for (let i = 0; i < count; i++) {
        const angle =
          kind === "hearts"
            ? -Math.PI / 2 + (Math.random() - 0.5) * 1.4
            : kind === "petals"
              ? Math.random() * Math.PI * 2
              : Math.random() * Math.PI * 2;
        const speed =
          kind === "fireworks"
            ? 2.4 + Math.random() * 6.8
            : kind === "hearts"
              ? 1.3 + Math.random() * 3.1
              : kind === "petals"
                ? 1.2 + Math.random() * 4.2
                : 2.5 + Math.random() * 6.8;

        const shapes: Particle["shape"][] =
          kind === "hearts"
            ? ["heart", "star"]
            : kind === "petals"
              ? ["petal", "star", "circle"]
              : kind === "fireworks"
                ? ["circle", "star"]
                : ["rect", "circle", "star", "petal"];

        particles.push({
          x: ox + (Math.random() - 0.5) * 28,
          y: oy + (Math.random() - 0.5) * 22,
          vx: Math.cos(angle) * speed,
          vy:
            Math.sin(angle) * speed -
            (kind === "confetti" || kind === "petals"
              ? 2.6
              : kind === "hearts"
                ? 1.3
                : 0.6),
          size:
            kind === "hearts"
              ? 5.5 + Math.random() * 5
              : kind === "petals"
                ? 4.5 + Math.random() * 4.5
                : 3.5 + Math.random() * 5,
          color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
          alpha: 1,
          decay:
            kind === "fireworks"
              ? 0.011 + Math.random() * 0.008
              : kind === "petals"
                ? 0.006 + Math.random() * 0.004
                : 0.007 + Math.random() * 0.006,
          gravity:
            kind === "hearts"
              ? -0.018
              : kind === "petals"
                ? 0.045
                : kind === "fireworks"
                  ? 0.062
                  : 0.115,
          drag: kind === "fireworks" ? 0.965 : 0.986,
          rotation: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.16,
          wobble: Math.random() * Math.PI * 2,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
        });
      }

      if (particles.length > 420) {
        particles = particles.slice(particles.length - 420);
      }
    };

    const onBurst = (e: Event) => {
      const custom = e as CustomEvent<CelebrationBurstDetail>;
      spawnBurst(custom.detail || {});
    };

    window.addEventListener("besto-celebration-burst", onBurst);

    const tick = () => {
      ctx.clearRect(0, 0, width, height);

      if (!motionQuery.matches && particles.length > 0) {
        const next: Particle[] = [];
        for (const p of particles) {
          p.wobble += 0.08;
          p.vx *= p.drag;
          p.vy = p.vy * p.drag + p.gravity;
          p.x += p.vx + (p.shape === "petal" ? Math.sin(p.wobble) * 0.55 : 0);
          p.y += p.vy;
          p.rotation += p.spin;
          p.alpha -= p.decay;

          if (p.alpha > 0.02 && p.y < height + 50 && p.y > -70) {
            ctx.save();
            ctx.globalAlpha = Math.max(0, p.alpha);
            ctx.fillStyle = p.color;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);

            if (p.shape === "rect") {
              ctx.fillRect(
                -p.size * 0.65,
                -p.size * 0.32,
                p.size * 1.3,
                p.size * 0.64
              );
            } else if (p.shape === "star") {
              drawStar(ctx, 0, 0, p.size);
            } else if (p.shape === "heart") {
              drawHeart(ctx, 0, -p.size * 0.5, p.size);
            } else if (p.shape === "petal") {
              drawPetal(ctx, 0, 0, p.size);
            } else {
              ctx.beginPath();
              ctx.arc(0, 0, p.size * 0.48, 0, Math.PI * 2);
              ctx.fill();
            }

            ctx.restore();
            next.push(p);
          }
        }
        particles = next;
      } else if (motionQuery.matches) {
        particles = [];
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("besto-celebration-burst", onBurst);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="celebration-canvas"
      aria-hidden="true"
    />
  );
}
