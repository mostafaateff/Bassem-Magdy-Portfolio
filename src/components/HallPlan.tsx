import { useRef } from 'react';
import { clients, shows, type Mark, type Plot } from '../data/career';
import { bySlug, render } from '../data/projects';
import { gsap, useMotion } from '../lib/motion';
import { CalendarIcon, FlagIcon, LandmarkIcon, SchoolIcon, StandIcon, TowerIcon } from './Icons';

const icons: Record<Mark, React.ReactNode> = {
  brand: <TowerIcon />,
  school: <SchoolIcon />,
  ministry: <LandmarkIcon />,
  show: <StandIcon />,
  day: <FlagIcon />,
  meeting: <CalendarIcon />,
};

const halls = [
  { title: 'Clients', plots: clients },
  { title: 'Annual events & exhibitions', plots: shows },
];

/** Everyone he has worked for, laid out like an exhibition floor: two halls, an aisle, a plot per name. */
export function HallPlan() {
  const plan = useRef<HTMLDivElement>(null);

  useMotion(plan, (root) => {
    root.querySelectorAll('.plan-hall').forEach((hall) => {
      gsap.from(hall.querySelectorAll('.plot > *'), { opacity: 0, scale: 0.94, duration: 0.8, ease: 'power3.out', stagger: 0.07, clearProps: 'all', scrollTrigger: { trigger: hall, start: 'top 78%' } });
    });
  });

  return (
    <div ref={plan} className="plan">
      {halls.map((hall) => (
        <div key={hall.title} className="plan-hall">
          <h3 className="ruled">{hall.title}</h3>
          <ul>
            {hall.plots.map((plot) => (
              <li key={plot.name} className="plot" data-mark={plot.mark} data-built={Boolean(plot.project)} style={{ '--at': plot.at } as React.CSSProperties}>
                <PlotFace plot={plot} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** A plot with a project in this portfolio shows its render */
function PlotFace({ plot }: { plot: Plot }) {
  const project = bySlug(plot.project);
  if (!project) {
    return (
      <div className="plot-face">
        {icons[plot.mark]}
        <span className="plot-name">{plot.name}</span>
      </div>
    );
  }
  return (
    <div className="plot-face">
      <img src={render(project, 1, true)} alt="" loading="lazy" decoding="async" />
      <span className="plot-name">{plot.name}</span>
    </div>
  );
}
