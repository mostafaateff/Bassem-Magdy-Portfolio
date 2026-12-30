import { useRef, useState } from 'react';
import { render, type Project } from '../data/projects';
import { HIDDEN, gsap, useMotion } from '../lib/motion';
import { GoLink } from '../lib/transition';

/** Column widths of each row, out of twelve. The pattern repeats down the page. */
const rows = [[7, 5], [4, 4, 4], [5, 7], [6, 6]];

function split(projects: Project[]) {
  const result: { spans: number[]; items: Project[] }[] = [];
  for (let at = 0, r = 0; at < projects.length; r++) {
    let spans = rows[r % rows.length];
    const left = projects.length - at;
    // A short last row still fills the full width
    if (left < spans.length) spans = Array(left).fill(12 / left);
    result.push({ spans, items: projects.slice(at, at + spans.length) });
    at += spans.length;
  }
  return result;
}

/** Booths hung like prints on a gallery wall. Each one is lit as it comes into view. */
export function BoothWall({ projects }: { projects: Project[] }) {
  const wall = useRef<HTMLDivElement>(null);

  useMotion(wall, (root) => {
    root.querySelectorAll<HTMLElement>('.wall-row').forEach((row) => {
      gsap.from(row.querySelectorAll('.print-light'), { opacity: 1, duration: 1.3, ease: 'power2.inOut', stagger: 0.16, scrollTrigger: { trigger: row, start: 'top 78%' } });
      gsap.from(row.querySelectorAll('.mask > *'), { yPercent: HIDDEN, duration: 1.1, ease: 'expo.out', stagger: 0.1, scrollTrigger: { trigger: row.querySelector('.print-text'), start: 'top 98%' } });
    });
    root.querySelectorAll<HTMLElement>('.print').forEach((print) => {
      gsap.fromTo(print.querySelectorAll('.print-frame img'), { yPercent: -4 }, { yPercent: 4, ease: 'none', scrollTrigger: { trigger: print, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  return (
    <div ref={wall} className="wall">
      {split(projects).map(({ spans, items }) => (
        <div key={items[0].slug} className="wall-row grid" data-size={items.length}>
          {items.map((p, i) => (
            <Print key={p.slug} project={p} span={spans[i]} />
          ))}
        </div>
      ))}
    </div>
  );
}

/** One booth or event: its render, its name and what it is. Pointing at it shows a second view. */
export function Print({ project, span = 4 }: { project: Project; span?: number }) {
  // The second view is only downloaded when someone reaches for it
  const [reached, setReached] = useState(false);
  return (
    <GoLink to={`/work/${project.slug}`} className="print" style={{ '--span': span } as React.CSSProperties} onPointerEnter={(e) => e.pointerType === 'mouse' && setReached(true)}>
      <span className="print-frame" data-frame>
        <img data-hero src={render(project, 1, span < 5)} alt={project.name} loading="lazy" decoding="async" />
        {reached && <img className="print-second" src={render(project, 2, span < 5)} alt="" />}
        <i className="print-light" />
      </span>
      <span className="print-text">
        <span className="mask">
          <span className="print-name">{project.name}</span>
        </span>
        <span className="print-kind">{project.kind}</span>
      </span>
    </GoLink>
  );
}
