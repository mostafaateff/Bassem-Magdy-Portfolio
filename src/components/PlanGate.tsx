import { useEffect, useRef, type RefObject } from 'react';
import { reducedMotion } from '../lib/motion';

interface Props {
  /** The tall section the gate opens in */
  section: RefObject<HTMLElement | null>;
  /** Height of the scroll it takes, in screens */
  screens: number;
}

/**
 * A sheet of paper over the first project, with the logo cut out of it. Scrolling moves the
 * camera through the lower plot until the sheet is gone and the project fills the screen.
 */
export function PlanGate({ section, screens }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const cut = useRef<SVGPathElement>(null);
  const text = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const el = box.current!;
    let frame = 0;

    const draw = () => {
      frame = 0;
      const top = -section.current!.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, top / (screens * window.innerHeight)));
      const open = p >= 1;
      el.style.visibility = open ? 'hidden' : 'visible';
      section.current!.dataset.gate = p > 0.86 ? 'open' : 'shut';
      if (open || top < -window.innerHeight) return;

      const [w, h] = [el.clientWidth, el.clientHeight];
      // On a phone the project only takes the upper part of the screen
      const middle = w < h ? h * 0.31 : h * 0.44;
      const from = Math.min((h * 0.58) / 116, (w * 0.62) / 92);
      // At this size the lower plot covers the whole screen
      const to = Math.max(w / 34, h / 34) * 1.1;
      const t = p * p * (3 - 2 * p);
      const s = from * (to / from) ** t;
      // The camera aims at the middle of the lower plot, and gets there early
      const aim = 1 - (1 - Math.min(1, p * 1.35)) ** 2;
      const x = w / 2 + (1 - aim) * (59 - 46) * from;
      const y = middle + (1 - aim) * (89 - 58) * from + (h / 2 - middle) * aim;
      const [ox, oy] = [x - 59 * s, y - 89 * s];
      const at = (px: number, py: number) => `${(ox + px * s).toFixed(1)} ${(oy + py * s).toFixed(1)}`;
      const r = (27 * s).toFixed(1);
      cut.current!.setAttribute(
        'd',
        `M0 0H${w}V${h}H0z` +
          `M${at(0, 0)}L${at(26, 0)}L${at(26, 116)}L${at(0, 116)}z` +
          `M${at(34, 0)}L${at(57, 0)}A${r} ${r} 0 0 1 ${at(57, 54)}L${at(34, 54)}z` +
          `M${at(34, 62)}L${at(65, 62)}A${r} ${r} 0 0 1 ${at(65, 116)}L${at(34, 116)}z`,
      );
      text.current!.style.opacity = String(Math.max(0, 1 - p * 5));
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener('scroll', ask, { passive: true });
    const observer = new ResizeObserver(ask);
    observer.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', ask);
      observer.disconnect();
    };
  }, [section, screens]);

  if (reducedMotion) return null;
  return (
    <div ref={box} className="gate" aria-hidden="true">
      <svg>
        <path ref={cut} fillRule="evenodd" />
      </svg>
      <p ref={text}>From a plan on paper to a place you can walk into.</p>
    </div>
  );
}
