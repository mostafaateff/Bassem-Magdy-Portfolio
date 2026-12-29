import type { CSSProperties } from 'react';
import { stand, type Note, type Project } from '../data/projects';
import { gsap } from '../lib/motion';

const vars = (v: Record<string, number>) => v as CSSProperties;

/**
 * A stand on paper with its parts pointed out. On wide screens each label sits at the end of its
 * line; on phones the points are numbered and the labels become a list underneath.
 */
export function Drawing({ project, notes, eager = false }: { project: Project; notes: Note[]; eager?: boolean }) {
  return (
    <div className="drawing" style={vars({ '--r': project.ratio ?? 1.78 })}>
      <div className="drawing-stand">
        <img src={stand(project)} alt={`${project.name} stand`} loading={eager ? 'eager' : 'lazy'} decoding="async" />
        {notes.map((n, i) => (
          <span key={n.title} className="drawing-mark" data-flip={n.flip} style={vars({ '--x': n.x, '--y': n.y, '--lift': n.lift })} aria-hidden="true">
            <i />
            <b>{i + 1}</b>
          </span>
        ))}
      </div>
      <ol className="drawing-notes">
        {notes.map((n) => (
          <li key={n.title} data-flip={n.flip} style={vars({ '--x': n.x, '--lift': n.lift })}>
            <h3>{n.title}</h3>
            <p>{n.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** The stand goes up from the floor, then the notes are drawn one after another. */
export function drawUp(root: Element, delay = 0) {
  const q = gsap.utils.selector(root);
  const time = gsap.timeline({ delay });
  time.fromTo(q('.drawing-stand img'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath' });
  q('.drawing-mark').forEach((mark, i) => {
    const at = 1 + i * 0.16;
    time
      .from(mark.querySelector('b'), { scale: 0, duration: 0.5, ease: 'back.out(2)' }, at)
      .from(mark.querySelector('i'), { clipPath: 'inset(100% 0% 0% 0%)', duration: 0.8, ease: 'expo.inOut', clearProps: 'clipPath' }, at + 0.1)
      .from(q('.drawing-notes li')[i], { autoAlpha: 0, duration: 0.5 }, at + 0.65);
  });
  return time;
}
