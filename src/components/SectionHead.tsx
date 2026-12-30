import { useRef, type ReactNode } from 'react';
import { gsap, revealLines, useMotion } from '../lib/motion';

interface Props {
  title: string;
  /** Said first, in full colour */
  lead: string;
  /** Continues the sentence in a quieter colour */
  text: string;
  /** The heading of a whole page instead of a section */
  main?: boolean;
  /** The action on the right */
  children?: ReactNode;
}

/** One heading for the whole site: title, a sentence in two tones, an action, and the line they stand on. */
export function SectionHead({ title, lead, text, main = false, children }: Props) {
  const head = useRef<HTMLElement>(null);
  useMotion(head, (root) => {
    const start = main ? 'top bottom' : 'top 78%';
    revealLines('.mask > *', root, start);
    gsap.from('.head-text, .head-action', { autoAlpha: 0, duration: 0.9, ease: 'power2.out', stagger: 0.1, delay: 0.35, scrollTrigger: { trigger: root, start } });
    gsap.from('.head-line, .head-name > i', { scaleX: 0, duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: root, start } });
  });
  const Title = main ? 'h1' : 'h2';
  return (
    <header ref={head} className="head">
      {/* The gold line is as long as the title */}
      <div className="head-name">
        <Title className="head-title mask">
          <span>{title}</span>
        </Title>
        <i />
      </div>
      <p className="head-text">
        {lead} <span>{text}</span>
      </p>
      {children && <div className="head-action">{children}</div>}
      <i className="head-line" />
    </header>
  );
}
