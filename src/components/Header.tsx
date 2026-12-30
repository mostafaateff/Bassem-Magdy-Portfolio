import { useEffect, useRef, useState } from 'react';
import type * as React from 'react';
import { useLocation } from 'react-router-dom';
import { mailHref, mailTarget, profile, whatsappHref } from '../data/profile';
import { booths, bySlug, events, projects, render, type Project } from '../data/projects';
import { GoLink } from '../lib/transition';
import { CalendarIcon, CaseIcon, ChatIcon, FrameIcon, MailIcon, PersonIcon, StandIcon } from './Icons';
import { Mark } from './Logo';

export const pages = [
  { to: '/projects', id: 'projects', label: 'Projects' },
  { to: '/events', id: 'events', label: 'Events' },
  { to: '/booths', id: 'booths', label: 'Booths' },
  { to: '/#about', id: 'about', label: 'About' },
  { to: '/#experience', id: 'experience', label: 'Experience' },
];

/** Icons of the phone menu */
const icons: Record<string, () => React.JSX.Element> = {
  projects: FrameIcon,
  events: CalendarIcon,
  booths: StandIcon,
  about: PersonIcon,
  experience: CaseIcon,
};

/** The page a route belongs to, so its link stays marked. */
function home(pathname: string) {
  const [, first, slug] = pathname.split('/');
  if (first === 'work') return bySlug(slug)?.event ? 'events' : 'booths';
  return first;
}

/** Which section the reader is in. */
function useSection(pathname: string) {
  const [active, setActive] = useState('');
  useEffect(() => {
    setActive('');
    const seen = new IntersectionObserver(
      (entries) => entries.forEach((e) => setActive((now) => (e.isIntersecting ? e.target.id : now === e.target.id ? '' : now))),
      { rootMargin: '-45% 0px -54% 0px' },
    );
    [...pages.map((p) => p.id), 'contact'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) seen.observe(el);
    });
    return () => seen.disconnect();
  }, [pathname]);
  return active || home(pathname);
}

/** Colour of the section under the bar: "ink", "mist" or "paper". */
function useTone(pathname: string) {
  const [tone, setTone] = useState('paper');
  useEffect(() => {
    const under = new IntersectionObserver((entries) => entries.forEach((e) => e.isIntersecting && setTone((e.target as HTMLElement).dataset.tone!)), {
      rootMargin: '-40px 0px -99% 0px',
    });
    document.querySelectorAll('[data-tone]').forEach((el) => under.observe(el));
    return () => under.disconnect();
  }, [pathname]);
  return tone;
}

/**
 * Lies on the page like the heading of a drawing. It leaves while you scroll down, comes back when
 * you scroll up, and takes the colour of the section under it. Opens downwards to show the projects.
 */
export function Header() {
  const { pathname } = useLocation();
  const active = useSection(pathname);
  const [open, setOpen] = useState(false);
  const tone = useTone(pathname);
  const [scrolled, setScrolled] = useState(false);
  const [away, setAway] = useState(false);
  const [preview, setPreview] = useState<Project>(projects[0]);
  const bar = useRef<HTMLElement>(null);
  const links = useRef<HTMLElement>(null);
  const marker = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const timer = useRef(0);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    let last = window.scrollY;
    const read = () => {
      const y = window.scrollY;
      setScrolled(y > 20);
      if (Math.abs(y - last) < 6) return;
      setAway(y > last && y > 120);
      last = y;
    };
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);

  // The marker slides under the link of the current section
  useEffect(() => {
    const link = links.current?.querySelector<HTMLElement>(`[data-id="${active}"]`);
    const el = marker.current!;
    el.style.opacity = link ? '1' : '0';
    if (link) {
      el.style.width = `${link.offsetWidth}px`;
      el.style.transform = `translateX(${link.offsetLeft}px)`;
    }
  }, [active]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      opener.current?.focus();
    };
    const outside = (e: Event) => !bar.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener('keydown', key);
    window.addEventListener('pointerdown', outside);
    return () => {
      window.removeEventListener('keydown', key);
      window.removeEventListener('pointerdown', outside);
    };
  }, [open]);

  const hover = (next: boolean, wait: number) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(next), wait);
  };
  const close = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };

  return (
    <header ref={bar} className="bar" data-tone-now={tone} data-scrolled={scrolled} data-away={away && !open} data-open={open} onPointerLeave={hover(false, 220)} onPointerEnter={(e) => open && hover(true, 0)(e)}>
      <div className="bar-line">
        <GoLink to="/" onClick={close} aria-label={`${profile.firstName} ${profile.lastName}, home`}>
          <Mark />
        </GoLink>
        <nav ref={links} aria-label="Main" className="bar-links">
          <i ref={marker} className="bar-marker" />
          {pages.map((p) => (
            <GoLink key={p.id} to={p.to} data-id={p.id} aria-current={active === p.id ? 'true' : undefined} onClick={close} onPointerEnter={p.id === 'projects' ? hover(true, 120) : hover(false, 160)}>
              {p.label}
            </GoLink>
          ))}
          <GoLink to={`${pathname}#contact`} data-id="contact" aria-current={active === 'contact' ? 'true' : undefined} onClick={close} onPointerEnter={hover(false, 160)}>
            Contact
          </GoLink>
        </nav>
        <button ref={opener} className="bar-toggle" aria-expanded={open} aria-controls="bar-panel" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <i />
          <i />
        </button>
      </div>
      <div className="bar-fold" id="bar-panel" inert={!open}>
        <div>
          {/* The phone menu scrolls by itself, so the smooth page scroll keeps out of it */}
          <div className="bar-panel" data-lenis-prevent={window.matchMedia('(max-width: 900px)').matches || undefined}>
            <nav aria-label="Sections" className="bar-pages">
              {pages.map((p, i) => {
                const PageIcon = icons[p.id];
                return (
                  <GoLink key={p.id} to={p.to} onClick={close} aria-current={active === p.id ? 'true' : undefined} style={{ '--i': i } as React.CSSProperties}>
                    <span>{p.label}</span>
                    <i aria-hidden="true">
                      <PageIcon />
                    </i>
                  </GoLink>
                );
              })}
              <GoLink to={`${pathname}#contact`} onClick={close} style={{ '--i': pages.length } as React.CSSProperties}>
                <span>Contact</span>
                <i aria-hidden="true">
                  <MailIcon />
                </i>
              </GoLink>
            </nav>
            <nav aria-label="Projects" className="bar-projects">
              {[
                { label: 'Events', list: events },
                { label: 'Booths', list: booths },
              ].map((group) => (
                <div key={group.label}>
                  <p>{group.label}</p>
                  <div>
                    {group.list.map((p) => (
                      <GoLink key={p.slug} to={`/work/${p.slug}`} from=".bar-preview img" onClick={close} onPointerEnter={() => setPreview(p)} onFocus={() => setPreview(p)} data-on={p === preview}>
                        {p.name}
                      </GoLink>
                    ))}
                  </div>
                </div>
              ))}
            </nav>
            <div className="bar-preview">
              {open && <img key={preview.slug} src={render(preview, 1, true)} alt="" />}
              <p>{preview.kind}</p>
            </div>
            <div className="bar-reach">
              <a href={mailHref} target={mailTarget} rel="noreferrer">
                <i aria-hidden="true">
                  <MailIcon />
                </i>
                <span>
                  <small>Email</small>
                  {profile.email}
                </span>
              </a>
              <a href={whatsappHref} target="_blank" rel="noreferrer">
                <i aria-hidden="true">
                  <ChatIcon />
                </i>
                <span>
                  <small>WhatsApp</small>
                  {profile.phone}
                </span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
