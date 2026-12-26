import type { ReactNode } from "react";
import { DisplayHeading } from "@/components/display-heading";
import { ParticleField } from "@/components/particle-field";
import { SmoothScroll } from "@/components/smooth-scroll";
import { history, platformWork, profile, projects, skills } from "@/content/portfolio";
import type { ShapeName } from "@/lib/particles/shapes";

/** A screen paired with a particle shape. The text sits on the opposite side. */
function Scene({
  id,
  shape,
  shapeSide,
  children,
}: {
  id?: string;
  shape: ShapeName;
  shapeSide: "left" | "right";
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      data-shape={shape}
      data-side={shapeSide}
      className="mx-auto flex min-h-[135svh] max-w-[1500px] items-center px-6 pt-[46svh] pb-24 md:px-12 md:py-32"
    >
      <div className={`w-full md:w-1/2 ${shapeSide === "left" ? "md:ml-auto md:pl-8" : "md:pr-8"}`}>
        {children}
      </div>
    </section>
  );
}

function ExternalLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="text-link text-xl font-semibold" href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export default function Home() {
  const contactEmail = process.env.CONTACT_EMAIL;

  return (
    <>
      <a
        href="#work"
        className="sr-only z-20 bg-paper px-4 py-2 text-ground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to work
      </a>
      <SmoothScroll />
      <ParticleField yearDigits={profile.year.slice(-2)} />

      <header className="fixed inset-x-0 top-0 z-10 bg-gradient-to-b from-ground to-transparent">
        <nav
          aria-label="Main"
          className="mx-auto flex max-w-[1500px] items-center gap-6 px-6 py-5 text-lg font-medium md:gap-10 md:px-12"
        >
          <a href="#top" className="mr-auto font-display text-3xl font-extrabold uppercase">
            {profile.firstName}
          </a>
          <a href="#work" className="hover:text-faience">Work</a>
          <a href="#projects" className="hover:text-faience">Projects</a>
          <a href="#contact" className="hover:text-faience">Contact</a>
        </nav>
      </header>

      <main id="top" className="relative z-[1] overflow-x-clip">
        <section
          data-shape="year"
          data-side="right"
          className="mx-auto flex min-h-svh max-w-[1500px] items-end px-6 pt-[46svh] pb-14 md:items-center md:px-12 md:pt-24"
        >
          <div className="md:w-1/2">
            <DisplayHeading
              as="h1"
              onLoad
              lines={[{ text: profile.firstName }, { text: profile.lastName, outlined: true }]}
            />
            <p className="mt-6 max-w-[34ch] text-xl leading-snug md:text-2xl">{profile.intro}</p>
          </div>
        </section>

        <section
          data-shape="scatter"
          className="mx-auto flex min-h-svh max-w-[1500px] items-center px-6 md:px-12"
        >
          <p className="max-w-[26ch] font-display text-5xl leading-none font-bold text-balance md:text-7xl lg:text-8xl">
            {profile.statement}
          </p>
        </section>

        <Scene id="work" shape="services" shapeSide="left">
          <div className="display-compact">
            <DisplayHeading lines={[{ text: "One live" }, { text: "platform", outlined: true }]} />
          </div>
          <p className="mt-6 max-w-[46ch] text-xl leading-snug">
            Bab Rizq Jameel is an employment platform in Saudi Arabia. I work on its core
            microservices as a software engineer at Digitas.
          </p>
          <dl className="mt-10 max-w-[52ch] space-y-6">
            {platformWork.map((item) => (
              <div key={item.title}>
                <dt className="text-2xl font-bold">{item.title}</dt>
                <dd className="mt-1 text-lg leading-normal text-muted">{item.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-10">
            <ExternalLink href="https://brj.com.sa">Visit the platform</ExternalLink>
          </p>
        </Scene>

        <Scene shape="merge" shapeSide="right">
          <div className="display-compact">
            <DisplayHeading lines={[{ text: "Ticket in," }, { text: "merge out", outlined: true }]} />
          </div>
          <p className="mt-6 max-w-[42ch] text-xl leading-snug">
            I contributed to Thanos and Fury, internal multi-agent systems that take a ticket all
            the way to a reviewed, tested merge request.
          </p>
          <p className="mt-6 max-w-[24ch] font-display text-4xl leading-none font-bold text-sand md:text-5xl">
            We used them to deliver a <span className="whitespace-nowrap">six-month</span> refactor in
            a single day.
          </p>
          <p className="mt-6 max-w-[46ch] text-lg leading-normal text-muted">
            I also worked on Mimir, which shows product and QA teams progress across projects and
            reports bugs automatically.
          </p>
        </Scene>

        <div id="projects">
          {projects.map((project) => (
            <Scene key={project.name} shape={project.shape} shapeSide={project.side}>
              <div className="display-compact">
                <DisplayHeading
                  lines={project.name
                    .split(" ")
                    .map((text, index) => ({ text, outlined: index === 1 }))}
                />
              </div>
              <p className="mt-6 max-w-[34ch] text-2xl leading-snug font-semibold">{project.summary}</p>
              <p className="mt-4 max-w-[50ch] text-lg leading-normal text-muted">{project.detail}</p>
              <p className="mt-4 text-lg text-sand">{project.stack.join(", ")}</p>
              {project.links.length > 0 && (
                <p className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
                  {project.links.map((link) => (
                    <ExternalLink key={link.href} href={link.href}>
                      {link.label}
                    </ExternalLink>
                  ))}
                </p>
              )}
            </Scene>
          ))}
        </div>

        <section data-shape="scatter" className="py-32">
          <h2 className="sr-only">Skills and background</h2>
          <div aria-hidden="true" className="marquee-track display">
            {[0, 1].map((copy) => (
              <span key={copy} className="flex">
                <span className="pr-[0.3em]">Queues</span>
                <span className="outlined pr-[0.3em]">Services</span>
                <span className="pr-[0.3em]">Agents</span>
                <span className="outlined pr-[0.3em]">Data</span>
              </span>
            ))}
          </div>
          <div className="mx-auto mt-20 grid max-w-[1500px] gap-12 px-6 sm:grid-cols-2 md:px-12 lg:grid-cols-4">
            {skills.map((group) => (
              <div key={group.area}>
                <h3 className="border-b border-line pb-3 text-2xl font-bold">{group.area}</h3>
                <ul className="mt-4 space-y-2 text-lg text-muted">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <ul className="mx-auto mt-24 max-w-[1500px] px-6 md:px-12">
            {history.map((entry) => (
              <li
                key={entry.what}
                className="grid gap-1 border-t border-line py-6 text-xl md:grid-cols-[1fr_2fr_1.5fr] md:gap-8"
              >
                <span className="text-muted">{entry.when}</span>
                <span className="font-bold">{entry.what}</span>
                <span>{entry.where}</span>
              </li>
            ))}
          </ul>
        </section>

        <Scene id="contact" shape="envelope" shapeSide="right">
          <DisplayHeading lines={[{ text: "Let’s" }, { text: "talk", outlined: true }]} />
          <p className="mt-6 max-w-[36ch] text-2xl leading-snug">
            Have a system that has to change while it keeps running? Tell me about it.
          </p>
          <ul className="mt-8 space-y-4">
            {contactEmail && (
              <li>
                <a className="text-link text-xl font-semibold" href={`mailto:${contactEmail}`}>
                  {contactEmail}
                </a>
              </li>
            )}
            <li>
              <ExternalLink href={profile.github}>GitHub</ExternalLink>
            </li>
          </ul>
        </Scene>
      </main>
    </>
  );
}
