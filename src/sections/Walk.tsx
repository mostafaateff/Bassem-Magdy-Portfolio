import { useCallback, useEffect, useRef, useState } from 'react';
import { ButtonFace } from '../components/Controls';
import { HallView } from '../components/HallView';
import { render, type Project } from '../data/projects';
import { reducedMotion, scrollTo } from '../lib/motion';
import { GoLink } from '../lib/transition';

interface Props {
  projects: Project[];
  title: string;
  /** The page's own heading when the walk is the whole page */
  main?: boolean;
  /** Opens through the logo, cut out of a sheet of paper */
  gate?: boolean;
}

/** Screens of scrolling it takes to go through the gate */
const GATE = 1.7;

/** One full screen, one project at a time. Scrolling chooses the project; the lights do the rest. */
export function Walk({ projects, title, main = false, gate = false }: Props) {
  const section = useRef<HTMLElement>(null);
  const range = useRef({ top: 0, length: 1, gate: 1 });
  const at = useRef(0);
  const gateAt = useRef(gate ? 0 : 1);
  const motto = useRef<HTMLParagraphElement>(null);
  const [target, setTarget] = useState(0);
  const [current, setCurrent] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const count = projects.length;
  const screens = gate && !reducedMotion ? GATE : 0;

  useEffect(() => {
    const el = section.current!;
    const read = () => {
      const { top, length, gate: distance } = range.current;
      const p = Math.min(1, Math.max(0, (window.scrollY - top) / length)) * (count - 1);
      at.current = p;
      if (screens) {
        const through = Math.min(1, Math.max(0, 1 - (top - window.scrollY) / distance));
        gateAt.current = through;
        el.dataset.gate = through > 0.9 ? 'open' : 'shut';
        // Switched once, not redrawn on every scroll step: large screens left traces of the text
        // Gone for a moment while the page is being left
        if (motto.current) motto.current.dataset.shown = String(through < 0.04);
      }
      // A little past the halfway point, so resting on it never flickers between two projects
      setTarget((now) => (Math.abs(p - now) > 0.55 ? Math.round(p) : now));
    };
    const measure = () => {
      // One screen as the stylesheet counts it. innerHeight changes on a phone when the address bar
      // slides away, which would make the picture jump in the middle of a scroll
      const screen = el.offsetHeight / ((count - 1) * 0.8 + 1 + screens);
      range.current = {
        top: el.getBoundingClientRect().top + window.scrollY + screens * screen,
        length: Math.max(1, (count - 1) * 0.8 * screen),
        gate: Math.max(1, screens * screen),
      };
      read();
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener('scroll', read, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', read);
    };
  }, [count, screens]);

  const onLeave = useCallback(() => setLeaving(true), []);
  const onArrive = useCallback((index: number) => {
    setCurrent(index);
    setLeaving(false);
  }, []);

  // Jumps in one step: the lights cover the distance, not the scroll
  const go = (i: number) => {
    const { top, length } = range.current;
    scrollTo(top + (length * i) / (count - 1), true);
  };

  const Title = main ? 'h1' : 'h2';
  const project = projects[current];
  return (
    <section ref={section} className="walk dark" id="projects" data-tone={screens ? undefined : 'ink'} style={{ '--count': count, '--gate': screens } as React.CSSProperties}>
      {screens > 0 && (
        <>
          <i className="walk-tone" data-tone="paper" style={{ height: `${(screens - 0.35) * 100}vh` }} />
          <i className="walk-tone" data-tone="ink" style={{ top: `${(screens - 0.35) * 100}vh`, bottom: 0 }} />
        </>
      )}
      <Title className="sr-only">{title}</Title>
      <div className="walk-pin">
        <HallView projects={projects} target={target} at={at} gate={screens ? gateAt : undefined} onLeave={onLeave} onArrive={onArrive} />
        <div className="cine grid" key={project.slug} data-leaving={leaving}>
          <h3 className="mask" data-long={project.name.length > 15}>
            <span>{project.name}</span>
          </h3>
          <div className="cine-text">
            <div className="mask">
              <p>{project.kind}</p>
            </div>
            <div className="mask">
              <p>{project.line}</p>
            </div>
          </div>
          <GoLink to={`/work/${project.slug}`} from=".walk .hall-area" className="button">
            <ButtonFace>View project</ButtonFace>
          </GoLink>
          <div className="cine-side" aria-hidden="true">
            {[2, 3].map((view) => view <= project.images && <img key={view} src={render(project, view, true)} alt="" decoding="async" />)}
          </div>
        </div>
        <div className="walk-bars">
          {projects.map((p, i) => (
            <button key={p.slug} onClick={() => go(i)} aria-label={`Go to ${p.name}`} aria-current={i === target}>
              <i data-on={i <= target} />
              <span aria-hidden="true">{p.name}</span>
            </button>
          ))}
        </div>
        {screens > 0 && (
          <p ref={motto} className="gate" data-shown="true" aria-hidden="true">
            From a plan on paper to a place you can walk into.
          </p>
        )}
      </div>
    </section>
  );
}
