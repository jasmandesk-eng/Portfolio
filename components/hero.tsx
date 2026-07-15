import Image from "next/image";
import { siteConfig } from "@/content/site";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__left">
        <div className="hero__copy">
          <p className="eyebrow hero__eyebrow">Portfolio / Software Engineering</p>
          <h1 id="hero-title">{siteConfig.name}</h1>
          <p className="hero__role">{siteConfig.role}</p>
          <p className="hero__intro">{siteConfig.intro}</p>
          <div className="hero__actions" aria-label="Hero actions">
            <a className="button button--dark" href={siteConfig.ctas.primary.href}>
              {siteConfig.ctas.primary.label}
            </a>
            <a className="button button--light" href={siteConfig.ctas.secondary.href}>
              {siteConfig.ctas.secondary.label}
            </a>
          </div>
        </div>
        <div className="hero__copy hero__copy--outline" aria-hidden="true">
          <p className="eyebrow hero__eyebrow">Portfolio / Software Engineering</p>
          <h1>{siteConfig.name}</h1>
          <p className="hero__role">{siteConfig.role}</p>
          <p className="hero__intro">{siteConfig.intro}</p>
        </div>
      </div>
      <div className="hero__right" aria-label="Portrait">
        <div className="hero__portrait-wrap">
          <Image
            src={siteConfig.assets.portrait}
            alt={`${siteConfig.name}, ${siteConfig.role}`}
            fill
            priority
            sizes="(max-width: 900px) 100vw, 50vw"
            className="hero__portrait"
          />
        </div>
      </div>
    </section>
  );
}
