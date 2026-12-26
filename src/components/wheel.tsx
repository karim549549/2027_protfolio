"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { bend, curlAt, eyeDistance } from "@/lib/cylinder";
import { anyColorIndex, readParticleColors } from "@/lib/particle-colors";
import type { Section } from "./section-scroller";

type Particle = {
  section: number;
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

/** A piece of a section that turns with the wheel, and its resting middle. */
type Rider = {
  element: HTMLElement;
  section: number;
  x: number;
  y: number;
  halfHeight: number;
  surface?: Rgb;
};

type Rgb = [number, number, number];

const AREA_PER_PARTICLE = 7000;
const MAX_PARTICLES_PER_SECTION = 320;
const POINTER_REACH = 130;
/** The wheel's surface is painted as this many flat slices per section. */
const SLICES = 96;
const HALF_TURN_VISIBLE = Math.PI / 2;

const wrap = (value: number, size: number) => ((value % size) + size) % size;

const parseHex = (hex: string): Rgb => {
  const value = parseInt(hex.trim().slice(1), 16);
  return [value >> 16, (value >> 8) & 255, value & 255];
};

function createParticle(section: number, width: number, height: number): Particle {
  const angle = Math.random() * Math.PI * 2;
  const speed = 6 + Math.random() * 16;
  return {
    section,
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

/**
 * Shows the sections as one long page wrapped around a wheel. The page is flat
 * while a section is at rest and curls into the wheel as it scrolls. A canvas
 * paints the surface and its particles; elements marked `data-rides-wheel` are
 * placed on the same curve.
 */
export function Wheel({ sections }: { sections: Section[] }) {
  const wheelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wheel = wheelRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const scroller = wheel?.closest<HTMLElement>("#scroller");
    if (!wheel || !canvas || !context || !scroller) return;

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const panels = [...wheel.querySelectorAll<HTMLElement>(".panel")];
    const colors = panels.map(readParticleColors);
    const grounds = panels.map((panel) =>
      parseHex(getComputedStyle(panel).getPropertyValue("--color-ground")),
    );
    const pointer = { x: -9999, y: -9999 };
    let particles: Particle[] = [];
    let riders: Rider[] = [];
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let placedAt = NaN;

    const measureRiders = () => {
      riders = panels.flatMap((panel, section) =>
        [...panel.querySelectorAll<HTMLElement>("[data-rides-wheel]")]
          .map((element) => ({ element, section })),
      ).map(({ element, section }) => {
        element.style.transform = "";
        const box = element.getBoundingClientRect();
        return {
          element,
          section,
          x: box.left + box.width / 2 - width / 2,
          y: box.top + box.height / 2 - height / 2,
          halfHeight: box.height / 2,
          surface: element.dataset.surface ? parseHex(element.dataset.surface) : undefined,
        };
      });
    };

    const placeRiders = (position: number, curl: number) => {
      if (position === placedAt && Number.isInteger(position)) return;
      // Rows push each other around at any time, so their resting places are never settled.
      measureRiders();
      placedAt = position;
      wheel.toggleAttribute("data-rolling", !Number.isInteger(position));
      const eye = eyeDistance(height);
      for (const { element, section, x, y } of riders) {
        const place = bend(y + (section - position) * height, curl, height);
        const facing = Math.cos(place.angle);
        const isHidden = Math.abs(place.angle) > HALF_TURN_VISIBLE;
        element.style.opacity = isHidden ? "0" : curl ? `${Math.min(1, facing * 1.25)}` : "";
        // Moves to the middle of the screen and back, so everything shares one vanishing point.
        element.style.transform =
          section === position
            ? ""
            : `translate(${-x}px, ${-y}px) perspective(${eye}px) translate3d(${x}px, ${place.y}px, ${place.z}px) rotateX(${-place.angle}rad)`;
      }
    };

    const paintSurface = (position: number, curl: number) => {
      const slice = height / SLICES;
      // The wheel carries on past the first and last sections.
      const first = Math.floor((position - 1.5) * SLICES);
      const end = Math.ceil((position + 1.5) * SLICES);
      for (let index = first; index < end; index++) {
        const top = bend((index / SLICES - position) * height - height / 2, curl, height);
        const bottom = bend((index / SLICES - position) * height - height / 2 + slice, curl, height);
        const middle = (top.angle + bottom.angle) / 2;
        if (Math.abs(middle) > HALF_TURN_VISIBLE) continue;

        const section = Math.min(Math.max(Math.floor(index / SLICES), 0), panels.length - 1);
        const facing = Math.cos(middle);
        const flatY = ((index + 0.5) / SLICES - section - 0.5) * height;
        const ground =
          riders.find(
            (rider) =>
              rider.surface &&
              rider.section === section &&
              Math.abs(flatY - rider.y) <= rider.halfHeight,
          )?.surface ?? grounds[section];
        // Dark surfaces catch a little light, or the wheel would vanish into the black.
        const [red, green, blue] = ground.map((channel) =>
          Math.round(
            channel * (1 - curl * 0.8 * (1 - facing)) +
              34 * curl * facing ** 3 * (1 - channel / 255),
          ),
        );
        const topHalf = (width / 2) * top.scale;
        const bottomHalf = (width / 2) * bottom.scale;
        const topY = height / 2 + top.y * top.scale;
        // Overlaps the next slice slightly to hide the seam.
        const bottomY = height / 2 + bottom.y * bottom.scale + 0.75;
        context.fillStyle = `rgb(${red} ${green} ${blue})`;
        context.beginPath();
        context.moveTo(width / 2 - topHalf, topY);
        context.lineTo(width / 2 + topHalf, topY);
        context.lineTo(width / 2 + bottomHalf, bottomY);
        context.lineTo(width / 2 - bottomHalf, bottomY);
        context.fill();
      }
    };

    const paintParticles = (position: number, curl: number, now: number, delta: number) => {
      const settle = 1 - Math.exp(-delta * 4);
      for (const particle of particles) {
        if (Math.abs(particle.section - position) >= 1.5) continue;
        particle.x = wrap(particle.x + particle.velocityX * delta, width);
        particle.y = wrap(particle.y + particle.velocityY * delta, height);

        const flatY = particle.y - height / 2 + (particle.section - position) * height;
        const place = bend(flatY, curl, height);
        if (Math.abs(place.angle) > HALF_TURN_VISIBLE) continue;
        const x = width / 2 + (particle.x - width / 2) * place.scale;
        const y = height / 2 + place.y * place.scale;

        const awayX = x - pointer.x;
        const awayY = y - pointer.y;
        const distance = Math.hypot(awayX, awayY) || 1;
        const strength = Math.max(0, 1 - distance / POINTER_REACH) * 45;
        particle.pushX += ((awayX / distance) * strength - particle.pushX) * settle;
        particle.pushY += ((awayY / distance) * strength - particle.pushY) * settle;

        context.globalAlpha =
          (0.6 + Math.sin(now / 1400 + particle.phase) * 0.25) * Math.cos(place.angle);
        context.fillStyle = colors[particle.section][particle.color];
        context.beginPath();
        context.arc(
          x + particle.pushX,
          y + particle.pushY,
          particle.radius * place.scale,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
      context.globalAlpha = 1;
    };

    const draw = (now: number) => {
      const delta = still ? 0 : Math.min((now - last) / 1000, 0.05);
      last = now;
      const exact = scroller.scrollTop / height;
      // Scroll positions are rounded to device pixels; a section at rest must be truly flat.
      const nearest = Math.round(exact);
      const position = Math.abs(exact - nearest) * height < 1 ? nearest : exact;
      const curl = still || position === nearest ? 0 : curlAt(position);

      context.clearRect(0, 0, width, height);
      placeRiders(position, curl);
      paintSurface(position, curl);
      paintParticles(position, curl, now, delta);
      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2);
      width = wheel.clientWidth;
      height = wheel.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);

      const count = Math.min(
        MAX_PARTICLES_PER_SECTION,
        Math.round((width * height) / AREA_PER_PARTICLE),
      );
      particles = panels.flatMap((_, section) =>
        Array.from({ length: count }, () => createParticle(section, width, height)),
      );
      wheel.dataset.ready = "";
      placedAt = NaN;
      cancelAnimationFrame(frame);
      draw(performance.now());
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
    const drawStill = () => draw(performance.now());

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(wheel);
    if (still) scroller.addEventListener("scroll", drawStill, { passive: true });
    addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);

    return () => {
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      scroller.removeEventListener("scroll", drawStill);
      removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  return (
    <div ref={wheelRef} className="wheel">
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
      {sections.map((section, index) => (
        <section
          key={section.id}
          aria-label={section.label}
          className={`panel ${section.light ? "light" : ""}`}
          style={{ "--index": index } as CSSProperties}
        >
          {section.content}
        </section>
      ))}
    </div>
  );
}
