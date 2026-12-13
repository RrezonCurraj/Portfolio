import { portfolioCopy, portfolioData } from "@/data/portfolio";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Timeline, TimelineHeading } from "@/components/ui/Timeline";

export function Experience() {
  const copy = portfolioCopy.experience;
  return (
    <section
      id="experience"
      className="section-shell content-section divided-section"
    >
      <SectionHeading
        number={copy.number}
        title={copy.title} compactTitle={portfolioCopy.mobile.experience}
        description={copy.intro}
        fillOnScroll
      />
      <Timeline
        title={copy.timelineTitle}
        periodLabel={copy.timelinePeriod}
        label={copy.timelineLabel}
        hint={copy.timelineHint}
        showJourneyGraphic
        items={[...portfolioData.experience].sort((a, b) => a.startDate.localeCompare(b.startDate)).map(job => ({
          id: `${job.company}-${job.startDate}`, title: job.company, role: job.role,
          period: job.period, description: job.description, clients: job.clients,
        }))}
      />
      {portfolioData.education.length > 0 && (
        <section id="education" aria-labelledby="education-heading">
          <TimelineHeading id="education-heading" title={copy.education} />
          <Timeline
            title={copy.educationTimelineTitle}
            periodLabel={copy.educationTimelinePeriod}
            label={copy.educationTimelineLabel}
            hint={copy.educationTimelineHint}
            headingLevel={4}
            items={[...portfolioData.education].sort((a, b) => a.startDate.localeCompare(b.startDate)).map(entry => ({
              id: `${entry.institution}-${entry.startDate}`, title: entry.degree,
              role: `${entry.institution} · ${entry.location}`,
              period: entry.period, description: entry.description,
            }))}
          />
        </section>
      )}
    </section>
  );
}
