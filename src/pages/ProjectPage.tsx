import { useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Print } from '../components/BoothWall';
import { ButtonFace } from '../components/Controls';
import { Drawing, drawUp } from '../components/Drawing';
import { Lightbox } from '../components/Lightbox';
import { booths, bySlug, events, render, stand, type Project } from '../data/projects';
import { HIDDEN, ScrollTrigger, gsap, revealLines, useMotion } from '../lib/motion';
import { useTitle } from '../lib/title';
import { GoLink, inFlight } from '../lib/transition';
import { NotFound } from './NotFound';

export function ProjectPage() {
  const project = bySlug(useParams().slug);
  return project ? <Case key={project.slug} project={project} /> : <NotFound />;
}

function Case({ project }: { project: Project }) {
  const page = useRef<HTMLElement>(null);
  const [zoom, setZoom] = useState<number | null>(null);
  const group = project.event ? { name: 'events', list: events } : { name: 'booths', list: booths };
  const place = group.list.indexOf(project);
  const more = [1, 2, 3].map((step) => group.list[(place + step) % group.list.length]);

  // Opened from its own render, the page is already lit
  const [lit] = useState(inFlight);
  useTitle(project.name);

  useMotion(page, (root, wide) => {
    gsap.from('.case-head .mask > *', { yPercent: HIDDEN, duration: 1.3, ease: 'expo.out', stagger: 0.09, delay: lit ? 0.15 : 0.7 });
    if (!lit) gsap.from('.case-head button i', { opacity: 1, duration: 1.8, ease: 'power2.inOut', delay: 0.4 });
    gsap.fromTo('.case-about > span', { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.case-about', start: 'top 80%', end: 'bottom 55%', scrub: 0.3 } });
    const board = root.querySelector('.case-board');
    if (board) ScrollTrigger.create({ animation: drawUp(board), trigger: board, start: 'top 62%' });
    root.querySelectorAll<HTMLElement>('.case-figure').forEach((figure) => {
      revealLines(figure.querySelectorAll('.mask > *'), figure, wide ? 'top 40%' : 'top 75%');
      // Goes dim as the next view covers it
      if (wide && figure.nextElementSibling) gsap.fromTo(figure.querySelector('button i'), { opacity: 0 }, { opacity: 0.8, ease: 'none', scrollTrigger: { trigger: figure.nextElementSibling, start: 'top bottom', end: 'top top', scrub: true } });
    });
  });

  return (
    <main ref={page} className="case">
      <header className="case-head dark" data-tone="ink">
        {/* Only on phones, where the render does not fill the screen */}
        <img className="case-glow" src={render(project, 1, true)} alt="" loading="lazy" />
        <button onClick={() => setZoom(1)} aria-label="Enlarge the main render">
          <img className="case-shot" src={render(project)} alt="" />
          <i />
        </button>
        <div className="case-title">
          <h1 className="mask">
            <span>{project.name}</span>
          </h1>
          <div>
            <div className="mask">
              <p>{project.kind}</p>
            </div>
            <div className="mask">
              <p>{project.line}</p>
            </div>
          </div>
        </div>
      </header>

      <section className="case-sheet sheet" data-tone="paper" aria-label="The design">
        <div className="case-brief">
          <p className="case-about">
            {project.about.split(' ').map((word, i) => (
              <span key={i}>{word} </span>
            ))}
          </p>
        </div>
        {project.notes && (
          <div className="case-board">
            <Drawing image={stand(project)} ratio={project.ratio ?? 1.78} name={project.name} notes={project.notes} />
          </div>
        )}
      </section>

      {/* Every view is whole, on a stage of its own; the next one slides over it */}
      <section className="case-views dark" data-tone="ink" aria-label="More views">
        {project.views.map((v, i) => (
          <figure key={v.title} className="case-figure" data-flip={i % 2 === 1}>
            <img className="case-air" src={render(project, i + 2, true)} alt="" loading="lazy" decoding="async" />
            <button onClick={() => setZoom(i + 2)} aria-label={`Enlarge: ${v.title}`}>
              <img src={render(project, i + 2)} alt="" loading="lazy" decoding="async" />
              <i />
            </button>
            <figcaption>
              <h3 className="ruled mask">
                <span>{v.title}</span>
              </h3>
              <p>{v.text}</p>
            </figcaption>
          </figure>
        ))}
      </section>

      {/* An event suggests events, a booth suggests booths */}
      <section className="more sheet" data-tone="paper">
        <header>
          <h2 className="ruled">More {group.name}</h2>
          <GoLink to={`/${group.name}`} className="button">
            <ButtonFace>All {group.name}</ButtonFace>
          </GoLink>
        </header>
        <div className="more-row">
          {more.map((p) => (
            <Print key={p.slug} project={p} />
          ))}
        </div>
      </section>

      {zoom && <Lightbox project={project} index={zoom} onChange={setZoom} onClose={() => setZoom(null)} />}
    </main>
  );
}
