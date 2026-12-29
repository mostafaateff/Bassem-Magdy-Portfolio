import { useRef, useState } from 'react';
import { HallPlan } from '../components/HallPlan';
import { SectionHead } from '../components/SectionHead';
import { roles, type Role } from '../data/career';
import { gsap, useMotion } from '../lib/motion';

const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const read = ([year, month]: [number, number]) => `${months[month - 1]} ${year}`;
const count = ([year, month]: [number, number]) => year * 12 + month;
const today = (): [number, number] => [new Date().getFullYear(), new Date().getMonth() + 1];
const span = (r: Role) => count(r.to ?? today()) - count(r.from) + 1;

/** The career drawn to scale: each job is a line of light as long as the time it lasted. */
export function Experience() {
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(roles.length - 1);

  useMotion(section, () => {
    gsap.from('.beam i', { scaleX: 0, duration: 0.9, ease: 'power3.inOut', stagger: 0.22, scrollTrigger: { trigger: '.career', start: 'top 72%' } });
  });

  return (
    <section ref={section} className="experience sheet" id="experience" data-tone="paper">
      <SectionHead title="Experience" lead="From animation studios in Cairo" text="to exhibition halls across Saudi Arabia and the Gulf." />

      <div className="career">
        <div className="beams" role="tablist" aria-label="Jobs, from first to current">
          {roles.map((r, i) => (
            <button
              key={r.company}
              id={`job-${i}`}
              className="beam"
              role="tab"
              aria-selected={i === active}
              aria-controls={`job-panel-${i}`}
              tabIndex={i === active ? 0 : -1}
              style={{ flexGrow: span(r) }}
              onClick={() => setActive(i)}
              onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
              onKeyDown={(e) => {
                const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                const next = i + (step ?? 0);
                if (!step || !roles[next]) return;
                e.preventDefault();
                setActive(next);
                document.getElementById(`job-${next}`)?.focus();
              }}
            >
              <span>{r.from[0]}</span>
              <i />
              <span className="sr-only">
                {r.title}, {r.company}
              </span>
            </button>
          ))}
          <span className="beams-now">Now</span>
        </div>

        <div className="jobs">
          {roles.map((r, i) => (
            <article key={r.company} id={`job-panel-${i}`} role="tabpanel" aria-labelledby={`job-${i}`} className="job" data-active={i === active}>
              <div>
                <p className="job-time">
                  {read(r.from)} to {r.to ? read(r.to) : 'present'}
                </p>
                <h3>{r.title}</h3>
                <p className="job-place">
                  <strong>{r.company}</strong>
                  {r.place}
                </p>
              </div>
              <div className="job-work">
                {r.work.map((text) => (
                  <p key={text}>{text}</p>
                ))}
                {r.partners && (
                  <ul aria-label="Worked with">
                    {r.partners.map((name) => (
                      <li key={name}>{name}</li>
                    ))}
                  </ul>
                )}
              </div>
            </article>
          ))}
        </div>
      </div>

      <HallPlan />
    </section>
  );
}
