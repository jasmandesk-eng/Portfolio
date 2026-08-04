import Image from "next/image";
import { siteConfig } from "@/content/site";

type HeroProps = {
  className?: string;
  decorative?: boolean;
};

export function Hero({ className = "", decorative = false }: HeroProps) {
  return (
    <section
      className={`hero ${className}`.trim()}
      aria-hidden={decorative ? true : undefined}
      aria-labelledby={decorative ? undefined : "hero-title"}
    >
      <div className="hero__media" aria-hidden="true">
        <Image
          src={siteConfig.assets.portrait}
          alt=""
          fill
          priority={!decorative}
          sizes="(max-width: 900px) 100vw, 68vw"
          className="hero__portrait"
        />
      </div>

      <div className="hero__copy">
        <p className="eyebrow hero__eyebrow">{siteConfig.role}</p>
        <h1 id={decorative ? undefined : "hero-title"}>{siteConfig.name}</h1>
        <p className="hero__line">
          {siteConfig.heroLine.split("\n").map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        <p className="hero__intro">{siteConfig.intro}</p>
        <div className="hero__actions" aria-label="Hero actions">
          <a className="button button--dark" href={siteConfig.ctas.primary.href} tabIndex={decorative ? -1 : undefined}>
            <span>{siteConfig.ctas.primary.label}</span>
            <span aria-hidden="true">&#8599;</span>
          </a>
          <a className="button button--light" href={siteConfig.ctas.secondary.href} tabIndex={decorative ? -1 : undefined}>
            <span>{siteConfig.ctas.secondary.label}</span>
            <span aria-hidden="true">&#8599;</span>
          </a>
        </div>

        <div className="hero__scroll" aria-hidden="true">
          <span>Scroll down</span>
          <span />
        </div>
      </div>
    </section>
  );
}
