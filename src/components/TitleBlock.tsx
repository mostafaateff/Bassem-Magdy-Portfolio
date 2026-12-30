import type { ReactNode } from 'react';
import { PinIcon, StandIcon, TagIcon } from './Icons';

export interface Cell {
  label: string;
  value: string;
}

/** A label without its own icon falls back to the tag */
const icons: Record<string, ReactNode> = {
  Stand: <StandIcon />,
  Type: <TagIcon />,
  'Based in': <PinIcon />,
};

/** The facts about a stand: a teal label over an ink value, each with its own icon. */
export function TitleBlock({ cells }: { cells: Cell[] }) {
  return (
    <dl className="specs">
      {cells.map((c) => (
        <div key={c.label}>
          <span className="spec-icon" aria-hidden="true">
            {icons[c.label] ?? <TagIcon />}
          </span>
          <dt>{c.label}</dt>
          <dd>{c.value}</dd>
        </div>
      ))}
    </dl>
  );
}
