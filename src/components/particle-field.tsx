"use client";

import { useEffect, useRef } from "react";
import { anyColorIndex, readParticleColors } from "@/lib/particle-colors";

type Particle = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  pushX: number;
  pushY: number;
  radius: number;
  color: number;
  phase: number;
};

const AREA_PER_PARTICLE = 7000;
const MAX_PARTICLES = 320;
const POINTER_REACH = 130;
/** How far particles travel for each pixel scrolled. */
const SCROLL_FOLLOW = 0.18;

const wrap = (value: number, size: number) => ((value % size) + size) % size;

function createParticle(width: number, height: number): Particle {
  const angle = Math.random() * Math.PI * 2;
  const speed = 6 + Math.random() * 16;
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    velocityX: Math.cos(angle) * speed,
    velocityY: Math.sin(angle) * speed,
    pushX: 0,
    pushY: 0,
    radius: 0.8 + Math.random() ** 2 * 1.9,
    color: anyColorIndex(),
    phase: Math.random() * Math.PI * 2,
  };
}

/** Loose dots that float behind one section and drift away from the pointer. */
export function ParticleField({ sectionIndex }: { sectionIndex: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -9999, y: -9999 };
    const colors = readParticleColors(canvas);
    let particles: Particle[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    const scroller = document.getElementById("scroller");
    let scrolled = scroller?.scrollTop ?? 0;

    const draw = (now: number) => {
      const delta = still ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      const position = scroller?.scrollTop ?? 0;
      const isOffScreen = Math.abs(position / height - sectionIndex) >= 1;
      if (isOffScreen && !still) {
        scrolled = position;
        frame = requestAnimationFrame(draw);
        return;
      }
      const scrollShift = (position - scrolled) * SCROLL_FOLLOW;
      scrolled = position;

      context.clearRect(0, 0, width, height);
      for (const particle of particles) {
        particle.x = wrap(particle.x + particle.velocityX * delta, width);
        particle.y = wrap(particle.y + particle.velocityY * delta - scrollShift, height);

        const awayX = particle.x - pointer.x;
        const awayY = particle.y - pointer.y;
        const distance = Math.hypot(awayX, awayY) || 1;
        const strength = Math.max(0, 1 - distance / POINTER_REACH) * 45;
        const settle = 1 - Math.exp(-delta * 4);
        particle.pushX += ((awayX / distance) * strength - particle.pushX) * settle;
        particle.pushY += ((awayY / distance) * strength - particle.pushY) * settle;

        context.globalAlpha = 0.6 + Math.sin(now / 1400 + particle.phase) * 0.25;
        context.fillStyle = colors[particle.color];
        context.beginPath();
        context.arc(
          particle.x + particle.pushX,
          particle.y + particle.pushY,
          particle.radius,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.min(MAX_PARTICLES, Math.round((width * height) / AREA_PER_PARTICLE));
      particles = Array.from(
        { length: count },
        (_, index) => particles[index] ?? createParticle(width, height),
      );
      if (still) draw(performance.now());
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
    };
    const onPointerLeave = () => {
      pointer.x = -9999;
      pointer.y = -9999;
    };

    resize();
    if (!still) frame = requestAnimationFrame(draw);
    addEventListener("resize", resize);
    addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("resize", resize);
      removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [sectionIndex]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-1 h-full w-full"
    />
  );
}
