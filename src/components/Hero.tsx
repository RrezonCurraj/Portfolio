"use client";

import { EditorialHero, type EliasBook } from "@/components/ui/EditorialHero";
import { portfolioCopy, portfolioData } from "@/data/portfolio";

const { personal, projects } = portfolioData;
const { desktopPortfolio: copy } = portfolioCopy;
const [first, ...surname] = personal.name.split(" ");
const covers: Pick<EliasBook, "art" | "colors">[] = [
  { art: "sunrise", colors: { cover: "#e1ebcc", type: "#171412", spine: "#a5bd67" } },
  { art: "lamp", colors: { cover: "#d3e3d2", type: "#171412", spine: "#8fb59a" } },
  { art: "path", colors: { cover: "#e2daf0", type: "#171412", spine: "#b4a6d8" } },
  { art: "days", colors: { cover: "#d3e6f1", type: "#171412", spine: "#a3c8de" } },
];
const books: EliasBook[] = projects.map((project, index) => {
  const title = project.displayTitle ?? project.title;
  return {
    ...covers[index % covers.length],
    href: project.caseStudy ? `/projects/${project.slug}` : project.link,
    label: title,
    title,
    coverLines: title.split(" "),
    topics: project.category ? [project.category.split(" · ")[0]] : [],
    chapter: portfolioCopy.projects.caseStudy,
    chapterTitle: title,
    text: project.summary ?? project.description,
  };
});

export function Hero() {
  return (
    <EditorialHero
      name={{ first, last: surname.join(" ") }}
      intro={{
        roles: [personal.role],
        headline: portfolioCopy.about.heading.split("\n"),
        description: personal.bio,
      }}
      books={books}
      bookCard={copy.book}
      letter={copy.letter}
      motion={{ bookCycle: 8 }}
      socialLinks={[
        { label: portfolioCopy.hero.work, href: "#projects" },
        { label: portfolioCopy.hero.cv, href: "/Rrezon_Curraj_CV.pdf", download: true },
        { label: copy.email, href: `mailto:${personal.email}` },
      ]}
    />
  );
}
