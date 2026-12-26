import type { ReactNode } from "react";
import { CursorPreview } from "@/components/cursor-preview";
import { CustomCursor } from "@/components/custom-cursor";
import { Poster } from "@/components/poster";
import { MoodboardScene, MuseumScene, SprintScene } from "@/components/project-scenes";
import { PushingName } from "@/components/pushing-name";
import { SectionScroller, type Section } from "@/components/section-scroller";
import { StretchedText } from "@/components/stretched-text";
import { accounts, profile, projects, type Project } from "@/content/portfolio";

/** A full-width link to a project, dressed in that project's own style. */
function ProjectBand({
  project,
  surface,
  className,
  title,
  scene,
}: {
  project: Project;
  /** The band's colour, which the wheel also paints while it turns. */
  surface: string;
  className: string;
  title: ReactNode;
  scene: ReactNode;
}) {
  return (
    <a
      href={project.href}
      target="_blank"
      rel="noreferrer"
      data-rides-wheel
      data-surface={surface}
      data-preview={project.id}
      data-cursor="open"
      className={`project-band ${className}`}
      style={{ backgroundColor: surface }}
    >
      <span className="project-title">
        {title}
        <span className="sr-only">{project.name}</span>
        <span className="project-summary">{project.summary}</span>
        <span className="sr-only">Opens in a new tab</span>
      </span>
      <span aria-hidden="true" className="contents">
        {scene}
      </span>
    </a>
  );
}

const sections: Section[] = [
  {
    id: "karim",
    label: "Karim",
    content: (
      <div data-rides-wheel className="m-auto w-full px-4 md:px-6">
        <PushingName first={profile.firstName} last={profile.lastName} />
      </div>
    ),
  },
  {
    id: "projects",
    label: "Projects",
    light: true,
    content: (
      <div className="project-bands">
        <div data-rides-wheel>
          <h2 className="project-heading">I’ve built tens of projects. Start with three.</h2>
        </div>
        <ProjectBand
          project={projects.museum}
          surface="#3b332a"
          className="museum-band"
          title={<StretchedText text="THE MUSEUM" letterWidth={0.5} />}
          scene={<MuseumScene />}
        />
        <ProjectBand
          project={projects.hania}
          surface="#e3dccb"
          className="hania-band"
          title={<StretchedText text="Hania Tarek" letterWidth={0.55} capHeight={0.72} />}
          scene={<MoodboardScene />}
        />
        <ProjectBand
          project={projects.devsArena}
          surface="#ee6a2c"
          className="arena-band"
          title={<StretchedText text="DEVS ARENA" letterWidth={0.5} capHeight={0.7} />}
          scene={<SprintScene />}
        />
      </div>
    ),
  },
  {
    id: "contact",
    label: "Contact",
    content: (
      <>
        <Poster />
        <ul data-rides-wheel className="account-links">
          {accounts.map((account) => (
            <li key={account.name}>
              <a className="text-link" href={account.href} target="_blank" rel="noreferrer">
                {account.name}
              </a>
            </li>
          ))}
        </ul>
      </>
    ),
  },
];

const previews = Object.values(projects).map(({ id, video }) => ({ id, video }));

export default function Home() {
  return (
    <SectionScroller sections={sections}>
      <CursorPreview previews={previews} />
      <CustomCursor />
      <ul aria-label="Contact" className="contact-buttons">
        <li>
          <a className="contact-button" href={`mailto:${profile.email}`}>
            Email
          </a>
        </li>
        <li>
          <a className="contact-button" href={profile.linkedin} target="_blank" rel="noreferrer">
            LinkedIn
          </a>
        </li>
        <li>
          <a className="contact-button contact-button-main" href={profile.cv} download>
            Download CV
          </a>
        </li>
      </ul>
    </SectionScroller>
  );
}
