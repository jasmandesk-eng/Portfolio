import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/footer";
import { ProjectPageReveal } from "@/components/route-transition/project-page-reveal";
import { SiteHeader } from "@/components/site-header";
import { projects } from "@/content/projects";
import { siteConfig } from "@/content/site";

type ProjectPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    return {};
  }

  return {
    title: project.name,
    description: project.summary,
    openGraph: {
      title: `${project.name} | ${siteConfig.name}`,
      description: project.summary,
      images: [
        {
          url: siteConfig.assets.ogImage,
          width: 1200,
          height: 630,
          alt: `${project.name} case study preview`
        }
      ]
    }
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);

  if (!project) {
    notFound();
  }

  return (
    <>
      <ProjectPageReveal />
      <SiteHeader compact tone="dark" />
      <main className="case-page">
        <section className="case-hero section-shell">
          <Link className="eyebrow back-link" href="/#case-studies">
            Back to case studies
          </Link>
          <div className="case-hero__grid">
            <div>
              <p className="eyebrow">{project.category}</p>
              <h1>{project.name}</h1>
              <p className="case-hero__summary">{project.summary}</p>
            </div>
            <dl className="case-meta">
              <div>
                <dt>Role</dt>
                <dd>{project.role}</dd>
              </div>
              <div>
                <dt>Stack</dt>
                <dd>{project.technologies.join(", ")}</dd>
              </div>
              <div>
                <dt>Evidence</dt>
                <dd>{project.evidenceLabel}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="section-shell case-body">
          {project.caseStudy.map((section) => (
            <article className="case-section" key={section.title}>
              <p className="eyebrow">{section.kicker}</p>
              <h2>{section.title}</h2>
              <div className="case-section__content">
                {section.body.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </article>
          ))}

          <article className="case-section">
            <p className="eyebrow">Contribution Accuracy</p>
            <h2>What is safe to claim</h2>
            <div className="claim-grid">
              <div>
                <h3>Verified</h3>
                <ul>
                  {project.contribution.verified.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Likely</h3>
                <ul>
                  {project.contribution.likely.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Needs Confirmation</h3>
                <ul>
                  {project.contribution.needsConfirmation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        </section>
      </main>
      <Footer />
    </>
  );
}
