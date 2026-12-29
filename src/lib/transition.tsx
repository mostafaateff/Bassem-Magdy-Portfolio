import { createContext, useCallback, useContext, useLayoutEffect, useRef, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import { Mark } from '../components/Logo';
import { fullName } from '../data/profile';
import { bySlug, render } from '../data/projects';
import { ScrollTrigger, gsap, reducedMotion, scrollTo } from './motion';

type Go = (to: string, image?: Element | null) => void;
const GoContext = createContext<Go>(() => undefined);
const titles: Record<string, string> = { '/projects': 'Projects', '/events': 'Events', '/booths': 'Booths' };

/** True while a render is growing into the next page, so that page can start already lit. */
export const inFlight = () => Boolean(document.querySelector('.flight'));

/** The clicked render leaves its frame and grows until it is the opening of its own project page. */
function takeOff(image: Element, slug: string) {
  const project = bySlug(slug)!;
  const box = image.getBoundingClientRect();
  const frame = (image.closest('[data-frame]') ?? image).getBoundingClientRect();
  const width = document.documentElement.clientWidth;
  const height = window.innerHeight;
  const cover = (w: number, h: number) => Math.max(w, (h * 16) / 9);
  const full = cover(width, height);

  const flight = document.createElement('div');
  flight.className = 'flight';
  flight.innerHTML = '<i></i><div><img alt=""><img alt=""></div>';
  const [small, large] = flight.querySelectorAll('img');
  small.src = render(project, 1, true);
  large.src = render(project);
  large.style.opacity = '0';
  void large.decode().then(() => gsap.to(large, { opacity: 1, duration: 0.25 }), () => undefined);
  flight.querySelectorAll('img').forEach((img) => (img.style.width = `${full}px`));
  document.body.append(flight);

  const whole = frame.width > width - 4 && frame.height > height - 4;
  const radius = parseFloat(getComputedStyle(image.closest('[data-frame]') ?? image).borderRadius) || 0;
  const clip = `inset(${frame.top}px ${width - frame.right}px ${height - frame.bottom}px ${frame.left}px round ${radius}px)`;
  const time = gsap.timeline({ defaults: { duration: whole ? 0.7 : 1.05, ease: whole ? 'power2.inOut' : 'power4.inOut' } });
  time
    .from(flight, { opacity: 0, duration: whole ? 0.45 : 0.15, ease: 'none' })
    .fromTo(flight.querySelector('i'), { opacity: 0 }, { opacity: 1, duration: 0.7, ease: 'power2.out' }, 0)
    .fromTo(
      flight.querySelectorAll('img'),
      {
        x: box.left + box.width / 2 - width / 2,
        y: box.top + box.height / 2 - height / 2,
        scale: whole ? 1.05 : cover(box.width, box.height) / full,
      },
      { x: 0, y: 0, scale: 1 },
      0,
    );
  if (!whole) time.fromTo(flight.querySelector('div'), { clipPath: clip }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }, 0);
  return time;
}

function land() {
  const flight = document.querySelector('.flight');
  const hero = document.querySelector<HTMLImageElement>('.case-head img');
  if (!flight) return;
  const leave = () => gsap.to(flight, { opacity: 0, duration: 0.35, ease: 'none', onComplete: () => flight.remove() });
  if (hero) hero.decode().then(leave, leave);
  else leave();
}

/**
 * Page changes. A project opens from its own render; every other move is a short ink curtain with
 * the name of where you are going.
 */
export function Curtain({ children }: { children: ReactNode }) {
  const curtain = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLSpanElement>(null);
  const walls = () => curtain.current!.querySelectorAll('.mark path');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const type = useNavigationType();
  const positions = useRef(new Map<string, number>());
  const current = useRef(pathname);
  const anchor = useRef('');
  const busy = useRef(false);

  useLayoutEffect(() => {
    if (current.current === pathname) return;
    current.current = pathname;
    ScrollTrigger.refresh();
    const target = anchor.current && document.getElementById(anchor.current);
    // Back returns to the same spot; every other move starts at the top or at a section
    if (target) scrollTo(target, true);
    else scrollTo(type === 'POP' ? (positions.current.get(pathname) ?? 0) : 0, true);
    anchor.current = '';
    ScrollTrigger.update();
    busy.current = false;
    if (reducedMotion) return;
    if (inFlight()) return land();
    gsap
      .timeline({ delay: 0.05 })
      .to(title.current, { yPercent: -110, duration: 0.35, ease: 'expo.in' })
      .to(walls(), { scaleX: 0, duration: 0.35, ease: 'expo.in' }, 0)
      .to(curtain.current, { yPercent: -100, duration: 0.7, ease: 'expo.inOut' }, 0.05)
      .set(curtain.current, { yPercent: 100 });
  }, [pathname, type]);

  useLayoutEffect(() => {
    history.scrollRestoration = 'manual';
    // y: 0 clears the stylesheet's offset, which GSAP would otherwise add to its own
    gsap.set(curtain.current, { y: 0, yPercent: 100 });
    const remember = () => {
      if (!busy.current) positions.current.set(current.current, window.scrollY);
    };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, []);

  const go = useCallback<Go>(
    (to, image) => {
      const [path, section = ''] = to.split('#');
      if (busy.current) return;
      if (path === current.current) return scrollTo(section ? document.getElementById(section)! : 0);
      busy.current = true;
      anchor.current = section;
      const leave = () => void navigate(path);
      if (reducedMotion) return leave();
      const project = bySlug(path.split('/').pop());
      if (image && project) {
        // Stops the page where it is; the render is already on its way
        scrollTo(window.scrollY, true);
        takeOff(image, project.slug).eventCallback('onComplete', leave);
        return;
      }
      title.current!.textContent = titles[path] ?? project?.name ?? fullName;
      gsap
        .timeline({ onComplete: leave })
        .fromTo(curtain.current, { yPercent: 100 }, { yPercent: 0, duration: 0.6, ease: 'expo.inOut' })
        // The two walls of the mark fold out from their shared corner
        .fromTo(walls(), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'expo.out', stagger: 0.05 }, 0.2)
        .fromTo(title.current, { yPercent: 110 }, { yPercent: 0, duration: 0.5, ease: 'expo.out' }, 0.25);
    },
    [navigate],
  );

  return (
    <GoContext.Provider value={go}>
      {children}
      <div ref={curtain} className="curtain dark" aria-hidden="true">
        <Mark />
        <div className="mask">
          <span ref={title} />
        </div>
      </div>
    </GoContext.Provider>
  );
}

interface GoLinkProps extends Omit<ComponentProps<typeof Link>, 'to'> {
  to: string;
  /** Selector of the render that opens the project, when it is not an img[data-hero] inside the link */
  from?: string;
}

/** A router link that plays the page change. "/#section" works from any page; new-tab clicks still work. */
export function GoLink({ to, from, onClick, ...rest }: GoLinkProps) {
  const go = useContext(GoContext);
  const handle = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    go(to, from ? document.querySelector(from) : event.currentTarget.querySelector('img[data-hero]'));
  };
  return <Link to={to} onClick={handle} {...rest} />;
}
