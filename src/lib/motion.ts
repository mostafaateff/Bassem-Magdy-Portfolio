import { useLayoutEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** How far a line starts below its mask. Letters stand taller than their line: at 112 the tips stayed in view */
export const HIDDEN = 150;

let lenis: Lenis | null = null;

export function startSmoothScroll() {
  if (reducedMotion || lenis) return;
  lenis = new Lenis({ lerp: 0.12 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  // Late fonts and opened menus change the page height; every start position is measured again then
  let height = document.body.offsetHeight;
  let timer = 0;
  new ResizeObserver(() => {
    if (document.body.offsetHeight === height) return;
    height = document.body.offsetHeight;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => ScrollTrigger.refresh(), 150);
  }).observe(document.body);
}

export function scrollTo(target: number | HTMLElement, immediate = false) {
  // The page may have just changed height; Lenis would clamp to the old one
  lenis?.resize();
  if (lenis) lenis.scrollTo(target, { immediate, force: true, duration: 1.5 });
  else if (typeof target === 'number') window.scrollTo(0, target);
  else target.scrollIntoView();
}

export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

/** Runs GSAP code scoped to an element, rebuilt when the layout switches between phone and desktop. */
export function useMotion(ref: RefObject<HTMLElement | null>, build: (root: HTMLElement, wide: boolean) => void | (() => void), deps: unknown[] = []) {
  const latest = useRef(build);
  latest.current = build;
  useLayoutEffect(() => {
    if (reducedMotion || !ref.current) return;
    const media = gsap.matchMedia(ref.current);
    media.add({ wide: '(min-aspect-ratio: 1/1)', tall: '(max-aspect-ratio: 999/1000)' }, (context) => {
      // A returned function runs when the motion is torn down
      return ref.current ? latest.current(ref.current, Boolean(context.conditions?.wide)) : undefined;
    });
    return () => media.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}

/** Text lines wrapped in <Lines> slide up from behind their own edge when they come into view. */
export function revealLines(targets: gsap.DOMTarget, trigger: gsap.DOMTarget, start = 'top 82%') {
  return gsap.from(targets, { yPercent: HIDDEN, duration: 1.3, ease: 'expo.out', stagger: 0.09, scrollTrigger: { trigger, start } });
}

export { gsap, ScrollTrigger };
