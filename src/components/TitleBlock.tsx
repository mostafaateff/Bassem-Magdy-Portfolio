import type { ReactNode } from 'react';
import { BrushIcon, FrameIcon, PenIcon, PinIcon, StandIcon, TagIcon } from './Icons';

export interface Cell {
  label: string;
  value: string;
}

/** A label without its own icon falls back to the tag */
const icons: Record<string, ReactNode> = {
  Stand: <StandIcon />,
  Project: <StandIcon />,
  Type: <TagIcon />,
  'Based in': <PinIcon />,
  City: <PinIcon />,
  Renders: <FrameIcon />,
  Designer: <PenIcon />,
  Tools: <BrushIcon />,
};

/** The facts about a stand: a blue label over an ink value, each with its own icon. */
export function TitleBlock({ cells, stacked = false }: { cells: Cell[]; stacked?: boolean }) {
  return (
    <dl className="specs" data-stacked={stacked}>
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
