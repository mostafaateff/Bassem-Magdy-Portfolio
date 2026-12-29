import { fullName } from '../data/profile';

const B = 'M0 0L30 10.92L38 21.83L38 30.83L32.5 35.33L40 45.56L40 54.56L32 59.65L0 48ZM10 13.14L10 22.64L26 28.46L28.5 26.87L28.5 22.37L26 18.96ZM10 32.14L10 42.14L27.5 48.51L30 46.92L30 41.92L27.5 38.51Z';
const M = 'M43 14.56L53.5 10.74L63 24.28L72.5 3.82L83 0L83 48L73 51.64L73 23.14L66.2 37.61L59.8 39.94L53 30.42L53 58.92L43 62.56Z';

/** B and M as two walls of a stand, meeting at the corner. */
export function Mark() {
  return (
    <svg className="mark" viewBox="0 0 83 62.56" aria-hidden="true">
      <path className="mark-b" fillRule="evenodd" d={B} />
      <path className="mark-m" d={M} />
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
