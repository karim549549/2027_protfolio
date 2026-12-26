import type { ReactNode } from "react";
import { DisplayHeading } from "@/components/display-heading";
import { HorizontalScroller, type Section } from "@/components/horizontal-scroller";
import { ParticleField } from "@/components/particle-field";
import { history, platformWork, profile, projects, skills } from "@/content/portfolio";

const sections: Section[] = [
  { id: "karim", label: "Karim" },
  { id: "digitas", label: "Digitas" },
  { id: "platform", label: "Platform" },
  { id: "agents", label: "AI agents" },
  ...projects.map(({ id, label }) => ({ id, label })),
  { id: "skills", label: "Skills" },
  { id: "background", label: "Background" },
  { id: "contact", label: "Contact" },
];

/** One screen of the horizontal page. Its content is sized to fit without scrolling down. */
function Panel({
  id,
  className = "",
  children,
}: {
  id: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`panel ${className}`}>
      <div className="m-auto w-full max-w-[1500px] px-6 pt-10 pb-28 md:px-12">{children}</div>
    </section>
  );
}

/** A panel with a large heading on the left and its details on the right. */
function Scene({
  id,
  heading,
  children,
}: {
  id: string;
  heading: ReactNode;
  children: ReactNode;
}) {
  return (
    <Panel id={id}>
      <div className="grid gap-x-12 gap-y-6 md:grid-cols-[1.15fr_1fr] md:items-center">
        {heading}
        <div>{children}</div>
      </div>
    </Panel>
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
    <HorizontalScroller sections={sections}>
      <ParticleField />

      <main className="relative z-[1] flex h-full">
        <Panel id="karim" className="hero">
            <DisplayHeading
              as="h1"
              onLoad
              lines={[{ text: profile.firstName }, { text: profile.lastName, outlined: true }]}
            />
          </Panel>

        <Panel id="digitas">
          <p className="statement">
            {profile.statement}
          </p>
          <p className="mt-6 max-w-[46ch] text-lg leading-snug md:text-xl">
            I’m a software engineer in Cairo. The platform is Bab Rizq Jameel, in Saudi Arabia, and I
            work on its core microservices.
          </p>
          <p className="mt-6">
            <ExternalLink href="https://brj.com.sa">Visit the platform</ExternalLink>
          </p>
        </Panel>

        <Panel id="platform">
          <DisplayHeading
            lines={[{ text: "Rebuilt while" }, { text: "running", outlined: true }]}
          />
          <dl className="mt-6 grid gap-x-12 gap-y-4 md:mt-12 md:grid-cols-3">
            {platformWork.map((item) => (
              <div key={item.title}>
                <dt className="text-xl font-bold md:text-2xl">{item.title}</dt>
                <dd className="mt-1 text-base leading-snug text-muted md:text-lg">{item.text}</dd>
              </div>
            ))}
          </dl>
        </Panel>

        <Scene id="agents" heading={<DisplayHeading lines={[{ text: "Ticket in," }, { text: "merge out", outlined: true }]} />}>
          <p className="max-w-[42ch] text-xl leading-snug">
            I contributed to Thanos and Fury, internal multi-agent systems that take a ticket all
            the way to a reviewed, tested merge request.
          </p>
          <p className="mt-6 max-w-[24ch] font-display text-4xl leading-none font-bold text-balance text-sand md:text-5xl">
            We used them to deliver a <span className="whitespace-nowrap">six-month</span> refactor in
            a single day.
          </p>
          <p className="mt-6 max-w-[46ch] text-lg leading-normal text-muted">
            I also worked on Mimir, which shows product and QA teams progress across projects and
            reports bugs automatically.
          </p>
        </Scene>

        {projects.map((project) => (
            <Scene key={project.name} id={project.id} heading={<DisplayHeading
                  lines={project.name
                    .split(" ")
                    .map((text, word) => ({ text, outlined: word === 1 }))}
                />}>
              <p className="max-w-[34ch] text-2xl leading-snug font-semibold">{project.summary}</p>
              <p className="mt-4 max-w-[50ch] text-lg leading-snug text-muted">{project.detail}</p>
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

        <Panel id="skills">
          <div aria-hidden="true" className="word-column display">
            <div className="word-column-track">
              {[0, 1].map((copy) => (
                <div key={copy}>
                  {["Queues", "Services", "Agents", "Data"].map((word, index) => (
                    <span key={word} className={`block ${index % 2 ? "outlined" : ""}`}>
                      {word}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
          <div className="relative md:ml-auto md:w-1/2">
            <h2 className="sr-only">Skills</h2>
            <div className="grid gap-5 sm:grid-cols-2 md:gap-x-12 md:gap-y-10">
              {skills.map((group) => (
                <div key={group.area}>
                  <h3 className="border-b border-line pb-2 text-xl font-bold md:pb-3 md:text-2xl">
                    {group.area}
                  </h3>
                  <p className="mt-2 leading-snug text-muted md:mt-3 md:text-lg md:leading-normal">
                    {group.items.join(", ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Panel>

        <Panel id="background">
          <DisplayHeading lines={[{ text: "So far" }]} />
          <ul className="mt-6 md:mt-10">
            {history.map((entry) => (
              <li
                key={entry.what}
                className="grid gap-1 border-t border-line py-4 text-xl md:py-6 md:grid-cols-[1fr_2fr_1.5fr] md:gap-8"
              >
                <span className="text-muted">{entry.when}</span>
                <span className="font-bold">{entry.what}</span>
                <span>{entry.where}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Scene id="contact" heading={<DisplayHeading lines={[{ text: "Let’s" }, { text: "talk", outlined: true }]} />}>
          <p className="max-w-[36ch] text-2xl leading-snug">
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
    </HorizontalScroller>
  );
}
