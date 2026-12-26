import type { ReactNode } from "react";
import { DisplayHeading } from "@/components/display-heading";
import { ParticleField } from "@/components/particle-field";
import { ProjectCard } from "@/components/project-card";
import { SectionScroller, type Section } from "@/components/section-scroller";
import { profile, projects } from "@/content/portfolio";

const sections: Section[] = [
  { id: "karim", label: "Karim" },
  { id: "projects", label: "Projects" },
  { id: "contact", label: "Contact" },
];

/** One full screen of the page. Its content is sized to fit without scrolling down. */
function Panel({ id, children }: { id: string; children: ReactNode }) {
  return (
    <section id={id} className="panel">
      <div className="m-auto w-full max-w-[1500px] py-10 pr-14 pl-6 md:pr-48 md:pl-12">
        {children}
      </div>
    </section>
  );
}

export default function Home() {
  const contactEmail = process.env.CONTACT_EMAIL;

  return (
    <SectionScroller sections={sections}>
      <ParticleField />

      <main className="relative z-[1]">
        <section id="karim" className="panel hero">
          <div className="m-auto">
            <DisplayHeading
              as="h1"
              onLoad
              lines={[{ text: profile.firstName }, { text: profile.lastName, outlined: true }]}
            />
          </div>
        </section>

        <Panel id="projects">
          <div className="project-section">
            <h2 className="project-heading">I’ve built tens of projects. Open a few.</h2>
            <ul className="project-list">
              {projects.map((project) => (
                <li key={project.id}>
                  <ProjectCard project={project} />
                </li>
              ))}
            </ul>
          </div>
        </Panel>

        <Panel id="contact">
          <div className="grid gap-x-12 gap-y-6 md:grid-cols-[1.15fr_1fr] md:items-center">
            <DisplayHeading lines={[{ text: "Let’s" }, { text: "talk", outlined: true }]} />
            <div>
              <p className="max-w-[36ch] text-2xl leading-snug">
                Have a system that has to change while it keeps running? Tell me about it.
              </p>
              <ul className="mt-8 space-y-4 text-xl font-semibold">
                {contactEmail && (
                  <li>
                    <a className="text-link" href={`mailto:${contactEmail}`}>
                      {contactEmail}
                    </a>
                  </li>
                )}
                <li>
                  <a className="text-link" href={profile.github} target="_blank" rel="noreferrer">
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
        </Panel>
      </main>
    </SectionScroller>
  );
}
