export const siteConfig = {
  name: "Jasman",
  role: "Software Engineer",
  heroLine: "Building intelligent systems.\nSolving real problems.",
  positioning:
    "Full-stack engineer building healthcare platforms, AI-assisted workflows, and complete products from interface architecture to backend systems.",
  intro:
    "I design and build precise software systems for complex domains: clinical operations, RAG-backed AI, product workflows, and data-rich platforms.",
  siteUrl: "https://portfolio.local",
  assets: {
    portrait: "/assets/portrait.png",
    ogImage: "/og.svg"
  },
  ctas: {
    primary: {
      label: "Explore my work",
      href: "#selected-work"
    },
    secondary: {
      label: "Contact me",
      href: "#contact"
    }
  },
  seo: {
    title: "Jasman | Software Engineer Portfolio",
    description:
      "A monochrome editorial portfolio for a software engineer focused on full-stack product development, AI and RAG systems, healthcare technology, and interface architecture.",
    ogAlt: "Monochrome portfolio preview for Jasman"
  },
  contact: {
    headline: "Build the kind of platform people trust under pressure.",
    note:
      "Contact details are intentionally kept configurable until the preferred public email or profile links are confirmed.",
    links: [
      {
        label: "Email available on request",
        href: "#contact"
      },
      {
        label: "LinkedIn to be confirmed",
        href: "#contact"
      }
    ]
  }
} as const;
