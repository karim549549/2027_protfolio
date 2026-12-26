"use client";

import { useEffect, useRef } from "react";

export function ParticleField({ yearDigits }: { yearDigits: string }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    let dispose: (() => void) | undefined;

    async function start() {
      const { createParticleField } = await import("@/lib/particles/field");
      if (cancelled || !host.current) return;
      const cleanUp = await createParticleField(host.current, yearDigits);
      if (cancelled) cleanUp();
      else dispose = cleanUp;
    }

    // The particles are decoration: without GPU support the page still works.
    start().catch((error) => console.warn("Particle field is unavailable", error));

    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [yearDigits]);

  return <div ref={host} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0" />;
}
