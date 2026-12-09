import { FrostedFolderLookbook } from "@/components/ui/FrostedFolderLookbook";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { portfolioCopy, portfolioData } from "@/data/portfolio";
import styles from "./Projects.module.css";

export function Projects() {
  const copy = portfolioCopy.projects;
  const sheets = portfolioData.projects.map((project) => ({
    image: project.image,
    title: project.displayTitle ?? project.title,
    href: project.caseStudy ? `/projects/${project.slug}` : project.link,
    external: !project.caseStudy,
    brandImage: project.imageStyle === "brand",
  }));

  return (
    <section id="projects" className={`section-shell content-section projects-section ${styles.section}`}>
      <SectionHeading number={copy.number} title={copy.title} description={copy.intro} />
      {sheets.length > 0 && (
        <FrostedFolderLookbook {...copy.folder} sheets={sheets} />
      )}
    </section>
  );
}
