import { siteConfig } from "@/content/site";

export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-title">
      <div className="section-shell contact__inner">
        <p className="eyebrow">Contact</p>
        <h2 id="contact-title">{siteConfig.contact.headline}</h2>
        <p>{siteConfig.contact.note}</p>
        <div className="contact__links">
          {siteConfig.contact.links.map((link) => (
            <a className="button button--light-on-dark" href={link.href} key={link.label}>
              {link.label}
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
