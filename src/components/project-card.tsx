"use client";

import Image from "next/image";
import { useState } from "react";
import type { Project } from "@/content/portfolio";

/** A thumbnail that plays a short silent clip on hover and opens the live site. */
export function ProjectCard({ project }: { project: Project }) {
  const [previewing, setPreviewing] = useState(false);

  const startPreview = () => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPreviewing(true);
  };
  const stopPreview = () => setPreviewing(false);

  return (
    <a
      href={project.href}
      target="_blank"
      rel="noreferrer"
      className="project-card"
      onPointerEnter={(event) => event.pointerType === "mouse" && startPreview()}
      onPointerLeave={stopPreview}
      onFocus={(event) => event.currentTarget.matches(":focus-visible") && startPreview()}
      onBlur={stopPreview}
    >
      <span className="project-thumbnail">
        <Image
          src={`/projects/${project.id}.webp`}
          alt=""
          fill
          sizes="(width < 48rem) 80vw, (width < 64rem) 40vw, 28vw"
          className="object-cover"
        />
        {previewing && (
          <Image
            src={`/projects/${project.id}-clip.webp`}
            alt=""
            fill
            unoptimized
            className="object-cover"
          />
        )}
      </span>
      <span className="mt-2.5 block text-lg leading-tight font-bold">{project.name}</span>
      <span className="mt-0.5 block leading-snug text-muted">{project.summary}</span>
      <span className="sr-only">Opens in a new tab</span>
    </a>
  );
}
