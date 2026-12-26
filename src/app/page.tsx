import type { CSSProperties } from "react";
import { DisplayHeading } from "@/components/display-heading";
import { Poster } from "@/components/poster";
import { ProjectCard } from "@/components/project-card";
import { SectionScroller, type Section } from "@/components/section-scroller";
import { accounts, profile, projects } from "@/content/portfolio";

const sections: Section[] = [
  {
    id: "karim",
    label: "Karim",
    content: (
      <div className="hero m-auto">
        <DisplayHeading
          lines={[{ text: profile.firstName }, { text: profile.lastName, outlined: true }]}
        />
      </div>
    ),
  },
  {
    id: "projects",
    label: "Projects",
    light: true,
    content: (
      <div className="m-auto w-full max-w-[1500px] pt-8 pr-14 pb-20 pl-6 md:pr-48 md:pl-12">
        <div className="project-section">
          <h2 className="project-heading">I’ve built tens of projects. Open a few.</h2>
          <ul className="project-list">
            {projects.map((project, index) => (
              <li key={project.id} style={{ "--order": index } as CSSProperties}>
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    ),
  },
  {
    id: "contact",
    label: "Contact",
    content: (
      <>
        <Poster />
        <ul className="account-links">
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

export default function Home() {
  return (
    <SectionScroller sections={sections}>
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
