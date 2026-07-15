import { siteConfig } from "@/content/site";

export function About() {
  return (
    <section className="section-shell about" id="about" aria-labelledby="about-title">
      <div className="about__statement">
        <p className="eyebrow">About</p>
        <h2 id="about-title">{siteConfig.positioning}</h2>
      </div>
      <div className="about__copy">
        <p>
          My strongest work sits where engineering, product design, and domain
          complexity meet. I am drawn to systems where the interface has to
          clarify real operations, not merely decorate data.
        </p>
        <p>
          Across these projects, the recurring pattern is ownership: shaping the
          product surface, modelling the data, building the backend, and
          integrating the workflows that make the platform useful.
        </p>
      </div>
    </section>
  );
}
