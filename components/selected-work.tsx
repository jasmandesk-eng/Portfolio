import Link from "next/link";
import { ProjectPreview } from "@/components/project-preview";
import { projects } from "@/content/projects";

export function SelectedWork() {
  return (
    <section className="section-shell selected-work" id="selected-work" aria-labelledby="selected-work-title">
      <div className="section-heading">
        <p className="eyebrow">Selected Work</p>
        <h2 id="selected-work-title">Platforms with operational depth.</h2>
        <p>
          Four healthcare and AI projects, framed only around evidence available in
          the repositories and contribution notes.
        </p>
      </div>
      <div className="project-grid">
        {projects.map((project, index) => (
          <article className="project-card reveal" style={{ "--delay": `${index * 90}ms` } as React.CSSProperties} key={project.slug}>
            <ProjectPreview variant={project.preview.variant} caption={project.preview.caption} />
            <div className="project-card__body">
              <div>
                <p className="eyebrow">{project.category}</p>
                <h3>{project.name}</h3>
                <p>{project.summary}</p>
              </div>
              <dl>
                <div>
                  <dt>Role</dt>
                  <dd>{project.role}</dd>
                </div>
                <div>
                  <dt>Stack</dt>
                  <dd>{project.technologies.slice(0, 5).join(", ")}</dd>
                </div>
              </dl>
              <ul className="contribution-list">
                {project.contributions.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
              <Link className="text-link" href={`/projects/${project.slug}`}>
                View case study
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
