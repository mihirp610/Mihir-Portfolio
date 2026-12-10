import { BlurText } from "./primitives/BlurText";
import { ProjectTilesWall, type ProjectTileItem } from "./gallery/ProjectTilesWall";

const projects: ProjectTileItem[] = [
  {
    n: "01",
    name: "Equinix SY5 Stage 2 Data Centre",
    loc: "Alexandria, NSW, Australia",
    value: "AUD $6.1M",
    scope:
      "Full access flooring estimation across multiple levels; complete bid package with material specs and alternatives.",
    tags: ["Data Centre", "Commercial", "Estimation"],
    image: "/project-gallery/data-centre.jpg",
  },
  {
    n: "02",
    name: "Structural Steel – Multi-Residential",
    loc: "New South Wales, Australia",
    value: "AUD $108,700",
    scope:
      "Complete estimates for 19 Belair Ave, Caringbah South (AUD $12,900) and 26-28 Station Street, Menangle (AUD $95,800); materials, labour, cutting, galvanization.",
    tags: ["Structural Steel", "Residential", "QS"],
    image: "/project-gallery/structural-steel.jpg",
  },
  {
    n: "03",
    name: "Wee Waa High School",
    loc: "NSW, Australia",
    value: "AUD $473,000",
    scope:
      "Raised access flooring evaluation and cost proposal including drawing mark-up, loading criteria assessment, and detailed scope breakdown.",
    tags: ["Institutional", "Educational", "Cost Planning"],
    image: "/project-gallery/education.jpg",
  },
];

export function Projects() {
  return (
    <section id="projects" className="project-wall-section" aria-label="projects gallery">
      <ProjectTilesWall items={projects} />
      <div className="project-wall__shade" aria-hidden="true" />
      <div className="project-wall__content">
        <header className="project-wall__header">
          <div className="px-[5vw] pb-6 shrink-0">
            <div className="font-cond text-amber text-[0.7rem] mb-4">— Projects in Motion</div>
            <BlurText
              className="font-display text-foreground"
              style={{ fontSize: "clamp(2.5rem, 6vw, 5rem)", lineHeight: 0.95 }}
              tokens={[
                { text: "Work" },
                { text: "that" },
                { text: "speaks" },
                { text: "for" },
                { node: <span className="text-amber">itself.</span>, text: "itself." },
              ]}
            />
          </div>
        </header>
        <div className="project-wall__projects">
          {projects.map((project) => (
            <article className="project-wall__card" key={project.n} data-project-card>
              <div className="project-wall__card-meta">
                <span>{project.n} / 03</span>
                <span>{project.value}</span>
              </div>
              <h3>{project.name}</h3>
              <p className="project-wall__location">{project.loc}</p>
              <p className="project-wall__scope">{project.scope}</p>
              <ul className="project-wall__tags" aria-label="Project categories">
                {project.tags.map((tag) => (
                  <li key={tag}>{tag}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <div className="project-wall__footer" aria-hidden="true">
          <span>Selected work</span>
          <span>Data centres · structural steel · education</span>
        </div>
      </div>
    </section>
  );
}
