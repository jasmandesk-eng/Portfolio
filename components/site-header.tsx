import Link from "next/link";
import { siteConfig } from "@/content/site";

type SiteHeaderProps = {
  compact?: boolean;
};

const navItems = [
  { label: "Work", href: "/#selected-work" },
  { label: "Capabilities", href: "/#capabilities" },
  { label: "Case Studies", href: "/#case-studies" },
  { label: "Contact", href: "/#contact" }
];

export function SiteHeader({ compact = false }: SiteHeaderProps) {
  return (
    <header className={`site-header ${compact ? "site-header--compact" : ""}`}>
      <Link className="site-mark" href="/" aria-label={`${siteConfig.name} home`}>
        <span>{siteConfig.name.slice(0, 1)}</span>
        <strong>{siteConfig.name}</strong>
      </Link>
      <nav aria-label="Primary navigation">
        {navItems.map((item) => (
          <Link key={item.href} href={item.href}>
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
