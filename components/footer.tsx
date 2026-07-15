import { siteConfig } from "@/content/site";

export function Footer() {
  return (
    <footer className="footer">
      <span>{siteConfig.name}</span>
      <span>Software engineering, healthcare platforms, AI systems.</span>
    </footer>
  );
}
