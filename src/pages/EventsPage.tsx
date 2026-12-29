import { useRef, useState } from 'react';
import { ButtonFace } from '../components/Controls';
import { EventFan } from '../components/EventFan';
import { Lightbox } from '../components/Lightbox';
import { SectionHead } from '../components/SectionHead';
import { events, render, type Project } from '../data/projects';
import { gsap, revealLines, useMotion } from '../lib/motion';
import { useTitle } from '../lib/title';
import { GoLink } from '../lib/transition';

export function EventsPage() {
  useTitle('Events');
  return (
    <main>
      <section className="events page dark" data-tone="ink">
        <SectionHead title="Events" count={events.length} lead="Gatherings, celebrations and national days," text="designed from the gate to the last photo spot." main />
        <EventFan />
      </section>
      <div className="chapters sheet" data-tone="paper">
        {events.map((p) => (
          <Chapter key={p.slug} project={p} />
        ))}
      </div>
    </main>
  );
}

/** One event: its story stays in place while every view of it passes by. */
function Chapter({ project }: { project: Project }) {
  const chapter = useRef<HTMLElement>(null);
  const [zoom, setZoom] = useState<number | null>(null);

  useMotion(chapter, (root) => {
    revealLines('h2 > *', root, 'top 75%');
    root.querySelectorAll('.chapter-views button').forEach((view) => {
      gsap.from(view.querySelector('i'), { opacity: 1, duration: 1.2, ease: 'power2.inOut', scrollTrigger: { trigger: view, start: 'top 82%' } });
    });
  });

  return (
    <article ref={chapter} className="chapter grid">
      <div className="chapter-text">
        <h2 className="mask">
          <span>{project.name}</span>
        </h2>
        <p>{project.about}</p>
        <GoLink to={`/work/${project.slug}`} className="button">
          <ButtonFace>View project</ButtonFace>
        </GoLink>
      </div>
      <div className="chapter-views">
        {Array.from({ length: project.images }, (_, i) => (
          <button key={i} onClick={() => setZoom(i + 1)} aria-label={`Enlarge: ${i ? project.views[i - 1].title : project.name}`}>
            <img src={render(project, i + 1, i > 0)} alt="" loading="lazy" decoding="async" />
            <i />
          </button>
        ))}
      </div>
      {zoom && <Lightbox project={project} index={zoom} onChange={setZoom} onClose={() => setZoom(null)} />}
    </article>
  );
}
