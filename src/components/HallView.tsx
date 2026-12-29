import { useEffect, useRef, useState, type RefObject } from 'react';
import { render, type Project } from '../data/projects';
import { reducedMotion } from '../lib/motion';
import { HELD, Scene, type SceneState } from '../lib/scene';

/** Seconds the lights take to move from one project to the next */
const CHANGE = 1.5;
/** The same between two views of one project */
const SWAP = 0.9;

interface Props {
  projects: Project[];
  /** Project that should be on screen */
  target: number;
  /** Which of its renders, 1 is the main one */
  view?: number;
  /** Position in the list as the reader scrolls, e.g. 2.4. Read every frame, so it is not state */
  at: RefObject<number>;
  /** How far the reader is through the opening sheet, 0 to 1. Without it there is no sheet */
  gate?: RefObject<number>;
  /** The lights have started to go down */
  onLeave: () => void;
  /** The lights of this project are coming up */
  onArrive: (index: number) => void;
  /** Another render of the same project is fully lit */
  onView?: () => void;
}

/**
 * Full-screen renders that hand over to each other by light. The change runs on its own clock, so
 * it always finishes cleanly wherever the reader stops scrolling.
 */
export function HallView({ projects, target, view = 1, at, gate, onLeave, onArrive, onView }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const area = useRef<HTMLElement>(null);
  const calls = useRef({ onLeave, onArrive, onView });
  calls.current = { onLeave, onArrive, onView };
  // The scene numbers its images: main renders first, then all second views, then all third ones
  const count = projects.length;
  const key = target + count * (view - 1);
  const wanted = useRef(key);
  wanted.current = key;
  const prepare = useRef<(index: number) => void>(() => undefined);
  const [live, setLive] = useState(false);
  const [plain, setPlain] = useState(reducedMotion);

  useEffect(() => {
    if (!plain) return void prepare.current(key);
    if (view === 1) calls.current.onArrive(target);
    calls.current.onView?.();
  }, [key, target, view, plain]);

  useEffect(() => {
    if (plain) return;
    const el = box.current!;
    let scene: Scene;
    try {
      scene = new Scene(canvas.current!, [1, 2, 3].flatMap((n) => projects.map((p) => render(p, n))));
    } catch {
      setPlain(true);
      return;
    }
    // Held here, because refs are already empty when the page is being left
    const [pin, part] = [el.parentElement!, area.current!];
    const measure = () => ({ width: el.clientWidth, height: el.clientHeight, seen: pin.clientHeight, top: part.offsetTop, shot: part.clientHeight });
    let size = measure();
    let seen = size.seen;
    let [top, shot] = [size.top, size.shot];
    // On a phone the whole render is small, so it is drawn with more of the screen's own pixels
    let scale = Math.min(window.devicePixelRatio || 1, window.matchMedia('(max-width: 900px)').matches ? 2.25 : 1.5);
    let frame = 0;
    let last = 0;
    let slow = 0;
    let shown = false;
    let settled = 0;
    let arrived = true;
    let same = false;
    // Seconds each of the two images has been on screen
    let ageA = 0;
    let ageB = 0;
    let time = 0;
    let through = gate?.current ?? 1;
    const s = scene.state;
    s.a = s.b = wanted.current;
    const pointer = { x: 0, y: 0 };
    const phone = window.matchMedia('(max-width: 900px)');

    const camera = (index: number, age: number) => 0.5 * (1 - Math.exp(-age / 7)) + 0.5 * Math.min(1, Math.max(0, at.current - index + 0.5));

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const gap = last ? now - last : 16;
      last = now;
      const step = Math.min(gap, 60) / 1000;
      // Screens that cannot keep up get fewer pixels, but never so few that the render looks soft.
      // The first seconds are skipped: images are still being decoded then
      if (!settled && shown) settled = now + 2500;
      slow = settled && now > settled && gap > 24 && gap < 1000 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 12 && scale > 0.8) {
        scale = Math.max(0.8, scale * 0.8);
        slow = 0;
      }
      scene.resize(size.width * scale, size.height * scale);

      if (s.a === s.b && wanted.current !== s.a && scene.has(wanted.current)) {
        s.b = wanted.current;
        s.way = s.b > s.a ? 1 : -1;
        time = ageB = 0;
        // Another view of the same project leaves the caption alone
        same = s.a % count === s.b % count;
        arrived = same;
        if (!same) calls.current.onLeave();
      }
      if (s.a !== s.b) {
        // Hurry when the reader is already past the project being lit
        time += step * (wanted.current === s.b ? 1 : 1.7);
        const t = Math.min(1, time / (same ? SWAP : CHANGE));
        s.mix = t * t * (3 - 2 * t);
        if (!arrived && t > 0.46) {
          arrived = true;
          calls.current.onArrive(s.b % count);
        }
        if (t === 1) {
          s.a = s.b;
          s.mix = 0;
          ageA = ageB;
          if (same) calls.current.onView?.();
        }
      }
      ageA += step;
      ageB += step;
      const ease = 1 - Math.exp(-step / 0.35);
      s.x += (pointer.x - s.x) * ease;
      s.y += (pointer.y - s.y) * ease;
      // The sheet follows the scroll with a little weight, so single wheel steps never show
      const goal = gate?.current ?? 1;
      through = Math.abs(goal - through) > 0.7 ? goal : through + (goal - through) * (1 - Math.exp(-step / 0.14));
      if (Math.abs(goal - through) < 0.0004) through = goal;
      // The address bar comes and goes: the picture glides to its new place
      const glide = 1 - Math.exp(-step / 0.12);
      seen += (size.seen - seen) * glide;
      top += (size.top - top) * glide;
      shot += (size.shot - shot) * glide;
      if (phone.matches) openPhone(s, through, size.width, size.height, seen, top, shot);
      else openSheet(s, through, size.width, size.height);
      s.za = camera(s.a % count, ageA);
      s.zb = camera(s.b % count, ageB);
      scene.draw();
      if (!shown && scene.has(s.a)) {
        shown = true;
        setLive(true);
      }
    };

    // The project asked for comes first, then its neighbours, one at a time
    prepare.current = async (index) => {
      const own = index % count;
      for (const i of [index, own + 1, own - 1, own + 2, own]) {
        if (i < 0 || (i !== index && i >= count)) continue;
        if (Math.abs((wanted.current % count) - own) > 1) return;
        await scene.load(i).catch(() => undefined);
      }
      const now = wanted.current % count;
      scene.keep([s.a, s.b, wanted.current, now - 2, now - 1, now, now + 1, now + 2]);
    };

    const resize = new ResizeObserver(() => {
      size = measure();
    });
    [el, pin, part].forEach((box) => resize.observe(box));
    const visible = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      last = 0;
      if (entry.isIntersecting) frame = requestAnimationFrame(tick);
    });
    visible.observe(el);
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        prepare.current(wanted.current);
      },
      { rootMargin: '200% 0px' },
    );
    near.observe(el);

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', move, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      visible.disconnect();
      near.disconnect();
      prepare.current = () => undefined;
      window.removeEventListener('pointermove', move);
      scene.dispose();
    };
  }, [projects, count, plain, at, gate]);

  const still = projects[plain ? target : 0];
  return (
    <div ref={box} className="hall" data-live={live} data-plain={plain} role="img" aria-label={projects[target].name}>
      {!live && <img key={`${still.slug}-${view}`} src={render(still, plain ? view : 1)} alt="" loading="lazy" />}
      <canvas ref={canvas} />
      {/* The part of the screen the picture covers: a project page opens from here */}
      <i ref={area} className="hall-area" data-view={view} />
    </div>
  );
}

/**
 * Places the sheet for one moment of the way through it. The logo grows from a fixed point inside
 * its lower plot at an even pace, so it feels like walking forward and not like a zoom.
 */
function openSheet(s: SceneState, through: number, w: number, h: number) {
  s.picY = 0.5;
  s.picH = 1;
  s.whole = 0;
  if (through >= 1) {
    s.cut = 0;
    s.view = 1;
    return;
  }
  const first = Math.min((h * 0.6) / 116, (w * 0.6) / 92);
  s.holdX = w / 2;
  s.holdY = h * (w < h ? 0.5 : 0.45);
  s.cutX = s.holdX + 13 * first;
  s.cutY = s.holdY + 31 * first;
  // Large enough for the lower plot to pass every corner of the screen
  const last = Math.max(s.cutX / 23, (w - s.cutX) / 21, s.cutY / 21, (h - s.cutY) / 21) * 1.12;
  // Slow start, slow end, even in between
  const t = through < 0.5 ? 2 * through * through * (1 - 0.35) + 0.35 * through : 1 - (2 * (1 - through) ** 2 * (1 - 0.35) + 0.35 * (1 - through));
  s.cut = first * (last / first) ** t;
  // The picture reaches full size before the logo leaves the screen
  const grown = Math.min(1, t / 0.55);
  s.view = HELD + (1 - HELD) * grown * grown * (3 - 2 * grown);
}

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/**
 * The same walk on a phone, in two moves. The logo stands in the middle of the screen and grows
 * until the stand fills all of it. Then the picture draws back until all of it is in view, uncropped.
 * `seen` is the part of the canvas above the browser's own bar, `top` and `shot` the place of the whole picture.
 */
function openPhone(s: SceneState, through: number, w: number, h: number, seen: number, top: number, shot: number) {
  const middle = seen / 2;
  // Tall enough to reach the end of the canvas from the middle of what is seen
  const full = Math.max(2 * (h - middle), (w * 9) / 16);
  const place = (y: number, height: number) => {
    s.picH = height / h;
    s.picY = (y + height / 2) / h;
  };
  const settled = smooth((through - 0.7) / 0.22);
  const begin = middle - full / 2;
  s.view = 1;
  s.cut = 0;
  s.whole = 1;
  place(begin + (top - begin) * settled, full + (shot - full) * settled);
  const p = through / 0.7;
  if (p >= 1) return;

  const first = Math.min((seen * 0.42) / 116, (w * 0.64) / 92);
  s.holdX = w / 2;
  s.holdY = middle;
  s.cutX = s.holdX + 13 * first;
  s.cutY = s.holdY + 31 * first;
  const last = Math.max(s.cutX / 23, (w - s.cutX) / 21, s.cutY / 21, (h - s.cutY) / 21) * 1.12;
  // Slow start, then an even pace
  const t = 0.4 * p + 0.6 * smooth(p);
  s.cut = first * (last / first) ** t;
  // The picture starts a little larger than the logo, so the whole stand is seen through it, and
  // is as tall as the screen by the time the top of the logo leaves
  const start = Math.min(full, 116 * first * 1.2);
  const edge = Math.log((middle + 31 * first) / 89 / first) / Math.log(last / first);
  const needed = Math.min(full, (89 * s.cut - 31 * first) * 2.04);
  const height = Math.max(needed, start + (full - start) * smooth(t / edge));
  place(middle - height / 2, height);
}
