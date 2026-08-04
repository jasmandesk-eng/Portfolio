import { About } from "@/components/about";
import { Capabilities } from "@/components/capabilities";
import { Contact } from "@/components/contact";
import { Footer } from "@/components/footer";
import { HeroCinematicExperience } from "@/components/office-sequence/hero-cinematic-experience";
import { ProjectCaseStudies } from "@/components/project-case-studies";
import { SelectedWork } from "@/components/selected-work";
import { SiteHeader } from "@/components/site-header";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroCinematicExperience />
        <SelectedWork />
        <Capabilities />
        <ProjectCaseStudies />
        <About />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
