import { useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ButtonFace } from '../components/Controls';
import { Drawing, drawUp } from '../components/Drawing';
import { Lightbox } from '../components/Lightbox';
import { TitleBlock } from '../components/TitleBlock';
import { fullName } from '../data/profile';
import { bySlug, projects, render, type Project } from '../data/projects';
import { ScrollTrigger, gsap, revealLines, useMotion } from '../lib/motion';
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
  const next = projects[(projects.indexOf(project) + 1) % projects.length];

  // Opened from its own render, the page is already lit
  const [lit] = useState(inFlight);
  useTitle(project.name);

  useMotion(page, (root, wide) => {
    gsap.from('.case-head .mask > *', { yPercent: 112, duration: 1.3, ease: 'expo.out', stagger: 0.09, delay: lit ? 0.15 : 0.7 });
    if (!lit) gsap.from('.case-head button i', { opacity: 1, duration: 1.8, ease: 'power2.inOut', delay: 0.4 });
    gsap.fromTo('.case-about span', { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.case-about', start: 'top 80%', end: 'bottom 55%', scrub: 0.3 } });
    if (project.notes) gsap.from('.case-sheet .floor', { scaleX: 0, duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.case-sheet .floor', start: 'top 95%' } });
    const board = root.querySelector('.case-board');
    if (board) ScrollTrigger.create({ animation: drawUp(board), trigger: board, start: 'top 62%' });
    root.querySelectorAll<HTMLElement>('.case-figure').forEach((figure) => {
      revealLines(figure.querySelectorAll('.mask > *'), figure, wide ? 'top 35%' : 'top 75%');
      // Goes dim as the next view covers it
      if (wide && figure.nextElementSibling) gsap.fromTo(figure.querySelector('button i'), { opacity: 0 }, { opacity: 0.8, ease: 'none', scrollTrigger: { trigger: figure.nextElementSibling, start: 'top bottom', end: 'top top', scrub: true } });
    });
  });

  return (
    <main ref={page} className="case">
      <header className="case-head dark" data-tone="ink">
        <button onClick={() => setZoom(1)} aria-label="Enlarge the main render">
          <img src={render(project)} alt="" />
          <i />
        </button>
        <div className="cine grid">
          <h1 className="mask" data-long={project.name.length > 17}>
            <span>{project.name}</span>
          </h1>
          <div className="cine-text">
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
          <TitleBlock
            stacked
            cells={[
              { label: 'Type', value: project.kind },
              ...(project.facts ?? []),
              { label: 'Renders', value: `${project.images} views` },
              { label: 'Designer', value: fullName },
            ]}
          />
        </div>
        {project.notes && (
          <div className="case-board">
            <Drawing project={project} notes={project.notes} />
            <i className="floor" />
          </div>
        )}
      </section>

      {/* Every view fills the screen; the next one slides over it */}
      <section className="case-views dark" data-tone="ink" aria-label="More views">
        {project.views.map((v, i) => (
          <figure key={v.title} className="case-figure">
            <button onClick={() => setZoom(i + 2)} aria-label={`Enlarge: ${v.title}`}>
              <img src={render(project, i + 2)} alt="" loading="lazy" decoding="async" />
              <i />
            </button>
            <figcaption className="case-note grid">
              <h3 className="mask">
                <span>{v.title}</span>
              </h3>
              <p>{v.text}</p>
              <span className="case-count">
                {i + 2} of {project.images}
              </span>
            </figcaption>
          </figure>
        ))}
      </section>

      <GoLink to={`/work/${next.slug}`} className="next grid" data-tone="mist">
        <div className="next-text">
          <p>Next project</p>
          <h2>{next.name}</h2>
          <p>{next.line}</p>
          <span className="button">
            <ButtonFace>View project</ButtonFace>
          </span>
        </div>
        <span className="next-image" data-frame>
          <img data-hero src={render(next)} alt="" loading="lazy" decoding="async" />
        </span>
      </GoLink>

      {zoom && <Lightbox project={project} index={zoom} onChange={setZoom} onClose={() => setZoom(null)} />}
    </main>
  );
}
