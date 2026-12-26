"use client";

import { useEffect, useRef } from "react";
import { PARTICLE_COLORS } from "@/lib/particle-colors";

type StreamDot = { x: number; speed: number; wave: number; spread: number; radius: number; color: string };
type SwarmDot = {
  x: number;
  angle: number;
  spin: number;
  orbit: number;
  follow: number;
  radius: number;
  color: string;
};

const HEIGHT = 64;
const SWARM_SIZE = 38;

const between = (low: number, high: number) => low + Math.random() * (high - low);
const anyColor = () => PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)];

/**
 * Progress drawn as particles: a stream flows from the start of the page to the
 * current section and feeds a swarm circling it. Swarm dots chase the section at
 * different speeds, so moving stretches them into a comet.
 */
export function SectionTrail({ count }: { count: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const scroller = canvas?.closest<HTMLElement>("#scroller");
    if (!canvas || !context || !scroller) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const middle = HEIGHT / 2;
    let width = 0;
    let frame = 0;
    let last = performance.now();
    let previousHead = 0;
    let energy = 0;
    let stream: StreamDot[] = [];
    let swarm: SwarmDot[] = [];

    const readHead = () =>
      ((scroller.scrollLeft / scroller.clientWidth + 0.5) / count) * width;

    const dot = (x: number, y: number, radius: number, color: string, alpha: number) => {
      context.globalAlpha = alpha;
      context.fillStyle = color;
      context.beginPath();
      context.arc(x, y, radius, 0, Math.PI * 2);
      context.fill();
    };

    const draw = (now: number) => {
      const delta = still ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      const head = readHead();
      const speed = delta > 0 ? Math.abs(head - previousHead) / delta : 0;
      previousHead = head;
      // Rises quickly while travelling and calms down slowly afterwards.
      const target = Math.min(speed / 500, 1);
      energy += (target - energy) * (1 - Math.exp(-delta * (target > energy ? 14 : 2.5)));

      context.clearRect(0, 0, width, HEIGHT);

      for (const particle of stream) {
        particle.x += particle.speed * (1 + energy * 5) * delta;
        if (particle.x > width) particle.x -= width;
        if (particle.x > head) continue;
        const nearHead = 1 - Math.min((head - particle.x) / 90, 1);
        const sway = Math.sin(particle.x / 46 - now / 900 + particle.wave * 0.7);
        const y = middle + (sway * 4 + particle.spread * (1 + energy * 1.6)) * (1 - nearHead * 0.6);
        const fadeIn = Math.min(particle.x / 40, 1);
        dot(particle.x, y, particle.radius, particle.color, (0.5 + nearHead * 0.4) * fadeIn);
      }

      for (const particle of swarm) {
        particle.x = still
          ? head
          : particle.x + (head - particle.x) * (1 - Math.exp(-delta * particle.follow));
        particle.angle += particle.spin * (1 + energy * 2) * delta;
        const x = particle.x + Math.cos(particle.angle) * particle.orbit;
        const y = middle + Math.sin(particle.angle) * particle.orbit * 0.85;
        dot(x, y, particle.radius, particle.color, 0.95);
      }

      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      width = canvas.clientWidth;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(HEIGHT * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      previousHead = readHead();

      stream = Array.from({ length: Math.round(width / 3.2) }, () => ({
        x: Math.random() * width,
        speed: between(16, 44),
        wave: Math.random(),
        spread: between(-4.5, 4.5),
        radius: between(0.7, 1.7),
        color: anyColor(),
      }));
      swarm = Array.from({ length: SWARM_SIZE }, () => ({
        x: previousHead,
        angle: Math.random() * Math.PI * 2,
        spin: between(0.7, 2.2) * (Math.random() < 0.8 ? 1 : -1),
        orbit: between(9, 21),
        follow: between(3.5, 16),
        radius: between(0.9, 2.1),
        color: anyColor(),
      }));
      if (still) draw(performance.now());
    };

    const onScroll = () => draw(performance.now());
    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    if (still) scroller.addEventListener("scroll", onScroll, { passive: true });
    else frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      scroller.removeEventListener("scroll", onScroll);
    };
  }, [count]);

  return <canvas ref={canvasRef} aria-hidden="true" className="section-trail" style={{ height: HEIGHT }} />;
}
