import Link from "next/link";
import { projects } from "@/content/projects";

export function ProjectCaseStudies() {
  return (
    <section className="section-shell case-list" id="case-studies" aria-labelledby="case-studies-title">
      <div className="section-heading">
        <p className="eyebrow">Case Studies</p>
        <h2 id="case-studies-title">Detailed work, without inflated claims.</h2>
      </div>
      <div className="case-list__items">
        {projects.map((project, index) => (
          <Link className="case-row" href={`/projects/${project.slug}`} key={project.slug}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div>
              <p className="eyebrow">{project.category}</p>
              <h3>{project.name}</h3>
            </div>
            <p>{project.summary}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}
