import { fullName } from '../data/profile';
import { MARK, plots } from '../lib/mark';

/** The floor plan of a stand that reads as a B. Hovering its link opens the aisles. */
export function Mark() {
  return (
    <svg className="mark" viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden="true">
      <path className="mark-wall" d={plots.wall} />
      <path className="mark-room" d={plots.room} />
      <path className="mark-deck" d={plots.deck} />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <Mark />
      <span>{fullName}</span>
    </span>
  );
}
