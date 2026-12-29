import type { ReactNode } from 'react';
import { Arrow } from './Arrow';

/**
 * Inside of every main button: the label, and a light disc that floods the button on hover.
 * Goes inside any link or button with className="button".
 */
export function ButtonFace({ children, icon = <Arrow /> }: { children: ReactNode; icon?: ReactNode }) {
  return (
    <>
      <span className="button-label">{children}</span>
      <span className="button-icon" aria-hidden="true">
        <span>{icon}</span>
        <span>{icon}</span>
      </span>
    </>
  );
}

interface StepperProps {
  onStep: (way: 1 | -1) => void;
  back: string;
  next: string;
  /** Shown between the arrows, e.g. "2 of 3" */
  count?: string;
}

/** Previous and next in one capsule. */
export function Stepper({ onStep, back, next, count }: StepperProps) {
  return (
    <div className="stepper">
      <button onClick={() => onStep(-1)} aria-label={back}>
        <Arrow back />
      </button>
      {count && <span aria-live="polite">{count}</span>}
      <button onClick={() => onStep(1)} aria-label={next}>
        <Arrow />
      </button>
    </div>
  );
}

const line = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const CopyIcon = () => (
  <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
    <path {...line} d="M9 9.5A1.5 1.5 0 0 1 10.5 8h7A1.5 1.5 0 0 1 19 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 9 17.5zM15 8V6.5A1.5 1.5 0 0 0 13.5 5h-7A1.5 1.5 0 0 0 5 6.5v7A1.5 1.5 0 0 0 6.5 15H9" />
  </svg>
);
export const DoneIcon = () => (
  <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
    <path {...line} d="M5.5 12.5l4.5 4.5 8.5-9.5" />
  </svg>
);
export const PhoneIcon = () => (
  <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
    <path {...line} d="M8.7 5H6.3A1.4 1.4 0 0 0 5 6.5 13.5 13.5 0 0 0 17.5 19a1.4 1.4 0 0 0 1.5-1.3v-2.4l-3.7-1.5-1.7 1.9a10 10 0 0 1-5.3-5.3l1.9-1.7z" />
  </svg>
);
export const CloseIcon = () => (
  <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
    <path {...line} d="M7 7l10 10M17 7L7 17" />
  </svg>
);
