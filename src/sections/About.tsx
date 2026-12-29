import { useRef } from 'react';
import { Software } from '../components/Software';
import { profile } from '../data/profile';
import { booths, events, render, thumb } from '../data/projects';
import { gsap, useMotion } from '../lib/motion';
import { GoLink } from '../lib/transition';

export function About() {
  const section = useRef<HTMLElement>(null);

  useMotion(section, (root) => {
    // Reading pace: words settle from pale to full as the paragraph moves up
    gsap.fromTo('.statement span', { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.statement', start: 'top 78%', end: 'bottom 48%', scrub: 0.3 } });
    const start = { trigger: '.proof', start: 'top 72%' };
    root.querySelectorAll<HTMLElement>('.proof [data-value]').forEach((el) => {
      const count = { value: 0 };
      // From the data, not from the text: this can run again while the text is still counting
      const value = Number(el.dataset.value);
      gsap.to(count, { value, duration: 1.8, ease: 'expo.out', onUpdate: () => (el.textContent = String(Math.round(count.value))), scrollTrigger: start });
    });
    // Everything counted is switched on piece by piece
    gsap.from('.proof-lights i', { opacity: 0.12, duration: 0.5, stagger: 0.07, scrollTrigger: start });
    gsap.from('.proof-stands img', { opacity: 0, duration: 0.6, stagger: { each: 0.035, from: 'random' }, scrollTrigger: start });
    gsap.from('.tool-level i', { opacity: 0.1, duration: 0.4, stagger: 0.05, scrollTrigger: { trigger: '.proof-tools', start: 'top 90%' } });
    gsap.from('.proof-events img', { opacity: 0, duration: 0.7, stagger: 0.12, delay: 0.3, scrollTrigger: start });
  });

  return (
    <section ref={section} className="about sheet" id="about" data-tone="paper">
      <h2 className="sr-only">About</h2>
      <p className="statement">
        {profile.statement.split(' ').map((word, i) => (
          <span key={i}>{word} </span>
        ))}
      </p>

      {/* Each number is drawn with the thing it counts: a light per year, a render per stand and event */}
      <div className="proof">
        <div className="proof-card proof-years">
          <p className="proof-label">Years of experience</p>
          <div>
            <p className="proof-number">
              <span data-value={profile.years}>{profile.years}</span>+
            </p>
            <div className="proof-lights" aria-hidden="true">
              {Array.from({ length: profile.years }, (_, i) => (
                <i key={i} />
              ))}
            </div>
            <dl className="proof-detail">
              {profile.yearsDetail.map((d) => (
                <div key={d.label}>
                  <dt>{d.label}</dt>
                  <dd>{d.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="proof-card proof-stands">
          <div className="proof-top">
            <p className="proof-label">Exhibition stands</p>
            <p className="proof-number" data-value={booths.length}>{booths.length}</p>
          </div>
          <div className="proof-wall">
            {booths.map((p) => (
              <GoLink key={p.slug} to={`/work/${p.slug}`} aria-label={p.name} title={p.name} data-frame>
                <img data-hero src={thumb(p)} alt="" loading="lazy" decoding="async" />
              </GoLink>
            ))}
          </div>
        </div>

        <div className="proof-card proof-events">
          <div className="proof-top">
            <p className="proof-label">Event environments</p>
            <p className="proof-number" data-value={events.length}>{events.length}</p>
          </div>
          <div className="proof-doors">
            {events.map((p) => (
              <GoLink key={p.slug} to={`/work/${p.slug}`} aria-label={p.name} title={p.name} data-frame>
                <img data-hero src={render(p, 1, true)} alt="" loading="lazy" decoding="async" />
              </GoLink>
            ))}
          </div>
        </div>

        <Software />
      </div>
    </section>
  );
}
