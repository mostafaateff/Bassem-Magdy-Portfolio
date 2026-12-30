import { useCallback, useEffect, useRef, useState } from 'react';
import { HallView } from '../components/HallView';
import { render, type Project } from '../data/projects';
import { reducedMotion, scrollTo } from '../lib/motion';

/** What a project shows after its renders were swapped: the large one, and the small ones in order */
interface Order {
  index: number;
  main: number;
  side: number[];
}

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
export function Walk({ projects, title, main: heading = false, gate = false }: Props) {
  const section = useRef<HTMLElement>(null);
  const range = useRef({ top: 0, length: 1, gate: 1 });
  const at = useRef(0);
  const gateAt = useRef(gate ? 0 : 1);
  const motto = useRef<HTMLParagraphElement>(null);
  const [target, setTarget] = useState(0);
  const [current, setCurrent] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [picked, setPicked] = useState<Order | null>(null);
  /** Asked for, but its render is still on the way: the page follows once the change starts */
  const [wish, setWish] = useState<Order | null>(null);
  const wished = useRef<Order | null>(null);
  /** The small frame that was pressed. It stands empty while the two renders trade places */
  const frame = useRef<HTMLElement | null>(null);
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

  const fill = useCallback(() => {
    if (frame.current) {
      frame.current.style.visibility = '';
      if (!reducedMotion) frame.current.firstElementChild?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350, easing: 'ease-out' });
    }
    frame.current = wished.current = null;
    setWish(null);
  }, []);
  const onLeave = useCallback(() => {
    fill();
    setLeaving(true);
  }, [fill]);
  const onFly = useCallback(() => {
    if (!wished.current) return;
    if (frame.current && !reducedMotion) frame.current.style.visibility = 'hidden';
    setPicked(wished.current);
  }, []);
  const onArrive = useCallback((index: number) => {
    setCurrent(index);
    setLeaving(false);
    setPicked((now) => (now && now.index !== index ? null : now));
  }, []);

  // Jumps in one step: the lights cover the distance, not the scroll
  const go = (i: number) => {
    const { top, length } = range.current;
    scrollTo(top + (length * i) / (count - 1), true);
  };

  const Title = heading ? 'h1' : 'h2';
  const project = projects[current];
  const main = picked?.index === current ? picked.main : 1;
  const side = picked?.index === current ? picked.side : Array.from({ length: project.images - 1 }, (_, i) => i + 2);

  // The caption follows the render: the project's own line, or what this view shows
  const caption = main === 1 ? project.line : project.views[main - 2].text;

  /** The small render takes the place of the large one, and the large one takes its place. */
  const pick = (slot: number, button: HTMLElement) => {
    if (frame.current || current !== target || leaving) return;
    frame.current = button;
    wished.current = { index: current, main: side[slot], side: side.map((view, i) => (i === slot ? main : view)) };
    setWish(wished.current);
  };
  const shown = [wish, picked].find((order) => order?.index === target);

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
        <HallView projects={projects} target={target} view={shown?.main ?? 1} at={at} gate={screens ? gateAt : undefined} from={frame} onLeave={onLeave} onArrive={onArrive} onFly={onFly} onView={fill} />
        {/* The caption stands on the dark end of the floor; the render stays in view behind it */}
        <div className="dock" key={project.slug} data-leaving={leaving}>
          <h3 className="mask">
            <span>{project.name}</span>
          </h3>
          <div className="dock-text">
            <p>{project.kind}</p>
            <p key={main} aria-live="polite">
              {caption}
            </p>
          </div>
          {/* The strip scrolls sideways on phones, so the smooth page scroll keeps out of it */}
          <div className="dock-views" data-lenis-prevent-touch>
            {side.map((view, slot) => (
              <button key={slot} style={{ '--i': slot } as React.CSSProperties} onClick={(e) => pick(slot, e.currentTarget)} aria-label={`Show large: ${view === 1 ? 'main view' : project.views[view - 2].title}`}>
                <img key={view} src={render(project, view, true)} alt="" decoding="async" />
              </button>
            ))}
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
