import { useCallback, useEffect, useRef, useState } from 'react';
import { ButtonFace } from '../components/Controls';
import { HallView } from '../components/HallView';
import { render, type Project } from '../data/projects';
import { gsap, reducedMotion, scrollTo } from '../lib/motion';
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
export function Walk({ projects, title, main: heading = false, gate = false }: Props) {
  const section = useRef<HTMLElement>(null);
  const range = useRef({ top: 0, length: 1, gate: 1 });
  const at = useRef(0);
  const gateAt = useRef(gate ? 0 : 1);
  const motto = useRef<HTMLParagraphElement>(null);
  const [target, setTarget] = useState(0);
  const [current, setCurrent] = useState(0);
  const [leaving, setLeaving] = useState(false);
  /** Set once someone swaps the main render: which project, what is large now, what is small */
  const [picked, setPicked] = useState<{ index: number; main: number; side: number[] } | null>(null);
  const swap = useRef<{ land: () => void; drop: () => void } | null>(null);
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

  const onLeave = useCallback(() => {
    swap.current?.drop();
    setLeaving(true);
  }, []);
  const onView = useCallback(() => swap.current?.land(), []);
  useEffect(() => () => swap.current?.drop(), []);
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
  const side = picked?.index === current ? picked.side : [2, 3].filter((view) => view <= project.images);

  /** The small render takes the place of the large one, and the large one takes its place. */
  const pick = (slot: number, button: HTMLElement) => {
    if (swap.current || current !== target || leaving) return;
    const next = side[slot];
    if (!reducedMotion) swap.current = trade(button, render(project, next, true), render(project, main, true), () => (swap.current = null));
    setPicked({ index: current, main: next, side: side.map((view, i) => (i === slot ? main : view)) });
  };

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
        <HallView projects={projects} target={target} view={picked?.index === target ? picked.main : 1} at={at} gate={screens ? gateAt : undefined} onLeave={onLeave} onArrive={onArrive} onView={onView} />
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
          <div className="cine-side">
            {side.map((view, slot) => (
              <button key={slot} onClick={(e) => pick(slot, e.currentTarget)} aria-label={`Show view ${view} of ${project.name} large`}>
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

/**
 * Two copies cross over: the small render grows into the large one's place while the large one
 * shrinks into the empty frame. `land` is called when the real picture is lit underneath.
 */
function trade(button: HTMLElement, small: string, large: string, done: () => void) {
  const pin = button.closest<HTMLElement>('.walk-pin')!;
  const base = pin.getBoundingClientRect();
  const frame = button.getBoundingClientRect();
  const place = pin.querySelector('.hall-area')!.getBoundingClientRect();
  // A full screen shows the middle of the render, so the copy is as large as the uncropped picture
  const width = Math.max(place.width, (place.height * 16) / 9);
  const height = (width * 9) / 16;
  const whole = { x: place.left - base.left + (place.width - width) / 2, y: place.top - base.top + (place.height - height) / 2 };
  // Frames are a little less wide than a render on large screens
  const scale = Math.max(frame.width / width, frame.height / height);
  const [cutX, cutY] = [(width - frame.width / scale) / 2, (height - frame.height / scale) / 2];
  const held = { x: frame.left - base.left - cutX * scale, y: frame.top - base.top - cutY * scale, scale };
  const inset = (x: number, y: number, r: number) => `inset(${y}px ${x}px ${y}px ${x}px round ${r}px)`;

  const layer = document.createElement('div');
  layer.className = 'walk-swap';
  const [down, up] = [large, small].map((src) => {
    const image = new Image();
    image.src = src;
    image.alt = '';
    image.style.width = `${width}px`;
    layer.append(image);
    return image;
  });
  pin.append(layer);
  button.style.opacity = '0';

  let flown = false;
  let lit = false;
  let over = false;
  const finish = () => {
    if (over) return;
    over = true;
    time.kill();
    window.clearTimeout(late);
    button.style.opacity = '';
    layer.remove();
    done();
  };
  const settle = () => {
    if (over || !flown || !lit) return;
    button.style.opacity = '';
    gsap.to(layer, { opacity: 0, duration: 0.3, ease: 'none', onComplete: finish });
  };
  const time = gsap
    .timeline({ defaults: { duration: 0.85, ease: 'power3.inOut' } })
    .fromTo(up, { x: held.x, y: held.y, scale, clipPath: inset(cutX, cutY, 12 / scale) }, { x: whole.x, y: whole.y, scale: 1, clipPath: inset(0, 0, 0) }, 0)
    .fromTo(down, { x: whole.x, y: whole.y, scale: 1, clipPath: inset(0, 0, 0) }, { x: held.x, y: held.y, scale, clipPath: inset(cutX, cutY, 12 / scale) }, 0)
    .add(() => {
      flown = true;
      settle();
    });
  // If the large file never arrives the copy still gives way
  const late = window.setTimeout(() => {
    lit = true;
    settle();
  }, 8000);
  return {
    land: () => {
      lit = true;
      settle();
    },
    drop: finish,
  };
}
