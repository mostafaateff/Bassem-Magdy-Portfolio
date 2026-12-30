import { useEffect, useRef } from 'react';
import low from '../assets/stage/low.webp';
import pools from '../assets/stage/pools.webp';
import stem from '../assets/stage/stem.webp';
import up from '../assets/stage/up.webp';
import wall from '../assets/stage/wall.webp';
import { gsap, useMotion } from '../lib/motion';

// Imported, so their names change with their content: the drawn lines below only fit these pictures
const files = { wall, pools, stem, up, low };

/** The outlines of the logo as they stand in the picture. The picture runs from -640 -160 to 1920 1200. */
const outlines = {
  stem: 'M986.9 210.4 1140.9 211 1150.3 908.9 988.3 909z',
  up: 'M1188.2 211.2 1324.2 211.8 1345 213.2 1365.6 217.2 1385.5 223.8 1404.5 232.8 1422.2 244.1 1438.4 257.5 1452.7 272.8 1465 289.8 1474.9 308.2 1482.4 327.6 1487.3 347.7 1489.5 368.3 1488.9 388.9 1485.6 409.2 1479.5 428.8 1470.9 447.5 1459.8 464.8 1446.3 480.5 1430.9 494.4 1413.6 506 1394.8 515.3 1374.8 522 1354 526.1 1332.7 527.5 1193.6 527.2z',
  low: 'M1194.5 575.3 1382.5 575.6 1403.9 577 1425.1 581.2 1445.6 588.1 1465.1 597.5 1483.4 609.4 1500 623.5 1514.8 639.6 1527.5 657.5 1537.8 676.8 1545.5 697.3 1550.6 718.5 1553 740.2 1552.5 762 1549.2 783.4 1543.1 804.2 1534.3 823.9 1522.9 842.3 1509.2 858.9 1493.4 873.5 1475.7 885.9 1456.4 895.7 1435.9 902.9 1414.6 907.3 1392.8 908.7 1200.1 908.9z',
};

/**
 * The hall behind the contact details, with the logo standing in it as an empty plot. The folded wall
 * was rendered without any light of its own, and each part of the logo alone, so every part can be
 * switched on with its own reflection on the floor. Two spotlights find the plot, the logo appears in
 * their light, and from then on they hold still.
 */
export function HallStage() {
  const stage = useRef<HTMLDivElement>(null);

  useMotion(stage, (root) => {
    const pick = (selector: string) => root.querySelector(selector);
    const light = (name: string) => pick(`[data-light="${name}"]`);
    // A tube that catches: two short flashes, then steady
    const strike = (what: Element | null, at: number) => {
      time
        .to(what, { opacity: 0.5, duration: 0.05, ease: 'none' }, at)
        .to(what, { opacity: 0.06, duration: 0.09, ease: 'none' }, at + 0.07)
        .to(what, { opacity: 0.8, duration: 0.05, ease: 'none' }, at + 0.24)
        .to(what, { opacity: 0.2, duration: 0.1, ease: 'none' }, at + 0.31)
        .to(what, { opacity: 1, duration: 0.7, ease: 'power2.out' }, at + 0.46);
    };
    gsap.set('.stage-light, .stage-run, .stage-beam', { opacity: 0 });
    gsap.set('.stage-wall', { opacity: 0.22 });
    gsap.set('.stage-draw path', { strokeDashoffset: 1000 });
    const time = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 45%' } });

    // The spotlights strike as thin rays and open up over the plot
    ['gold', 'white'].forEach((name, i) => {
      const beam = pick(`[data-beam="${name}"]`);
      strike(beam, i * 0.3);
      time.fromTo(beam, { scaleX: 0.06 }, { scaleX: 1, duration: 1.5, ease: 'power3.inOut' }, 0.35 + i * 0.3);
    });
    time.to('.stage-wall', { opacity: 1, duration: 2.4, ease: 'sine.inOut' }, 0.5).to(light('pools'), { opacity: 1, duration: 1.4, ease: 'sine.inOut' }, 0.8);
    // The logo is drawn in their light, then each part catches
    ['stem', 'up', 'low'].forEach((name, i) => {
      time.to(`.stage-draw [data-part="${name}"] path`, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' }, 1.15 + i * 0.22);
      strike(light(name), 2.5 + i * 0.4);
    });
    time.to('.stage-draw', { opacity: 0, duration: 0.8, ease: 'none' }, 3.6).to('.stage-run', { opacity: 1, duration: 1.2 }, 4);

    // From then on the light keeps walking through the logo
    const walk = gsap.timeline({ repeat: -1, repeatDelay: 1.4, paused: true, defaults: { duration: 1.1, ease: 'sine.inOut' } });
    ['stem', 'up', 'low'].forEach((name, i) => walk.to(light(name), { opacity: 0.35 }, i * 0.9).to(light(name), { opacity: 1 }, i * 0.9 + 1.1));
    time.add(() => void walk.play(), 5.6);

    gsap.fromTo('.stage-set', { scale: 1.09 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom bottom', scrub: 0.6 } });
    return () => void walk.kill();
  });

  useEffect(() => {
    const el = stage.current!;
    // Nothing moves while the footer is out of sight
    const seen = new IntersectionObserver(([entry]) => (el.dataset.on = String(entry.isIntersecting)));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  const lines = (copies: number[]) =>
    Object.entries(outlines).map(([part, d]) => (
      <g key={part} data-part={part}>
        {copies.map((i) => (
          <path key={i} d={d} pathLength={1000} />
        ))}
      </g>
    ));

  return (
    <div ref={stage} className="stage" data-on="false" aria-hidden="true">
      <div className="stage-set">
        <img className="stage-wall" src={files.wall} alt="" loading="lazy" decoding="async" />
        <i className="stage-beam" data-beam="gold" />
        <i className="stage-beam" data-beam="white" />
        {(['pools', 'stem', 'up', 'low'] as const).map((name) => (
          <img key={name} className="stage-light" data-light={name} src={files[name]} alt="" loading="lazy" decoding="async" />
        ))}
        <svg className="stage-draw" viewBox="-640 -160 2560 1360">
          {lines([0, 1])}
        </svg>
        <svg className="stage-run" viewBox="-640 -160 2560 1360">
          {lines([0, 1, 2])}
        </svg>
      </div>
    </div>
  );
}
