import { useRef, useState } from 'react';
import { ButtonFace } from '../components/Controls';
import { SectionHead } from '../components/SectionHead';
import { services } from '../data/profile';
import { render } from '../data/projects';
import { gsap, useMotion } from '../lib/motion';
import { GoLink } from '../lib/transition';

export function Services() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  // Images stack in the order they were opened, so the newest always uncovers the last one
  const [stack, setStack] = useState([0]);

  const open = (i: number) => {
    if (i === active) return;
    setActive(i);
    setStack((s) => [...s.filter((n) => n !== i), i]);
  };

  useMotion(section, () => {
    gsap.from('.service', { '--line': 0, duration: 1.4, ease: 'expo.inOut', stagger: 0.1, scrollTrigger: { trigger: '.service-list', start: 'top 82%' } });
  });

  return (
    <section ref={section} className="services grid" id="services" data-tone="mist">
      <SectionHead title="Services" count={services.length} lead="From one corner plot to a whole evening," text="planned, drawn and rendered by the same hand.">
        <GoLink to="/#contact" className="button">
          <ButtonFace>Get in touch</ButtonFace>
        </GoLink>
      </SectionHead>
      <div className="service-image">
          {services.map((s, i) => (
            <img key={s.name} src={render(s.project, s.view)} alt={i === active ? `${s.project.name}` : ''} loading="lazy" decoding="async" data-active={i === active} style={{ zIndex: stack.indexOf(i) }} />
          ))}
        </div>
        <ul className="service-list">
          {services.map((s, i) => (
            <li key={s.name} className="service" data-active={i === active} onPointerEnter={(e) => e.pointerType === 'mouse' && open(i)}>
              <button aria-expanded={i === active} onClick={() => open(i)}>
                {s.name}
              </button>
              <div className="fold">
                <p>{s.detail}</p>
              </div>
            </li>
          ))}
        </ul>
    </section>
  );
}
