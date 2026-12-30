import { useEffect, useRef, useState } from 'react';
import { Stepper } from '../components/Controls';
import { Drawing, drawUp } from '../components/Drawing';
import { TitleBlock } from '../components/TitleBlock';
import { fullName, profile } from '../data/profile';
import { openers, thumb } from '../data/projects';
import { afterIntro } from '../lib/intro';
import { HIDDEN, gsap, reducedMotion, useMotion } from '../lib/motion';

/** The first sheet: the name, and one stand with its parts explained. */
export function Opening() {
  const section = useRef<HTMLElement>(null);
  const board = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const busy = useRef(false);
  const [index, setIndex] = useState(0);
  const { project, image, ratio, notes } = openers[index];

  useMotion(section, () => {
    const time = gsap
      .timeline({ paused: true, defaults: { ease: 'expo.out' } })
      .from('h1 .mask > *', { yPercent: HIDDEN, duration: 1.4, stagger: 0.1 }, 0.1)
      .from('.opening-role > *', { yPercent: HIDDEN, duration: 1.1 }, 0.5)
      .from('.opening-name > i', { scaleX: 0, duration: 1.2 }, 0.6)
      .from('.opening-foot', { autoAlpha: 0, duration: 0.8, ease: 'none' }, 1.1);
    return afterIntro(() => time.play());
  });

  useMotion(
    board,
    (root) => {
      const time = drawUp(root, first.current ? 0.5 : 0).eventCallback('onComplete', () => (busy.current = false));
      first.current = false;
      time.pause(0);
      return afterIntro(() => time.play());
    },
    [index],
  );

  // Have the next stand ready before it is asked for
  useEffect(() => {
    new Image().src = openers[(index + 1) % openers.length].image;
  }, [index]);

  const show = (next: number) => {
    if (next === index) return;
    if (reducedMotion) return setIndex(next);
    if (busy.current) return;
    busy.current = true;
    gsap
      .timeline({ onComplete: () => setIndex(next) })
      .to(board.current!.querySelectorAll('.drawing-notes li, .drawing-mark'), { autoAlpha: 0, duration: 0.25 })
      .to(board.current!.querySelector('.drawing-stand img'), { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.6, ease: 'expo.in' }, 0.1);
  };

  return (
    <section ref={section} className="opening sheet" id="top" data-tone="paper">
      <div className="opening-title">
        <div className="opening-name">
          <h1 aria-label={fullName}>
            <span className="mask">
              <span>{profile.firstName}</span>
            </span>
            <span className="mask">
              <span>{profile.lastName}</span>
            </span>
          </h1>
          <i aria-hidden="true" />
        </div>
        <div className="opening-role mask">
          <p>{profile.title}, from floor plan to final render.</p>
        </div>
      </div>
      <div className="opening-board" ref={board} key={project.slug}>
        <Drawing image={image} ratio={ratio} name={project.name} notes={notes} eager />
      </div>
      <div className="opening-foot">
        <TitleBlock
          cells={[
            { label: 'Stand', value: project.name },
            { label: 'Type', value: project.kind },
            { label: 'Based in', value: profile.location },
          ]}
        />
        <div className="opening-keys">
          <div className="opening-picks">
            {openers.map((o, i) => (
              <button key={o.project.slug} onClick={() => show(i)} aria-pressed={i === index} aria-label={`Show ${o.project.name}`} title={o.project.name}>
                <img src={thumb(o.project)} alt="" />
              </button>
            ))}
          </div>
          <Stepper onStep={(way) => show((index + way + openers.length) % openers.length)} back="Previous stand" next="Next stand" />
        </div>
      </div>
    </section>
  );
}
