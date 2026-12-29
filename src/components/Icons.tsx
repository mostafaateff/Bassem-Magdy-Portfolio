import type { ReactNode } from 'react';

const Icon = ({ children }: { children: ReactNode }) => (
  <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {children}
  </svg>
);

/** A stand: canopy, two walls and the floor */
export const StandIcon = () => (
  <Icon>
    <path d="M4 8.5 12 4.5l8 4M6 8v10.5M18 8v10.5M3.5 18.5h17M9.5 18.5v-5h5v5" />
  </Icon>
);
export const TagIcon = () => (
  <Icon>
    <path d="M4.5 5.5v6l8 8 7-7-8-8h-6a1 1 0 0 0-1 1zM8.6 8.6h.01" />
  </Icon>
);
export const PinIcon = () => (
  <Icon>
    <path d="M12 20.5s6.5-5.6 6.5-10.5a6.5 6.5 0 0 0-13 0c0 4.9 6.5 10.5 6.5 10.5z" />
    <circle cx="12" cy="10" r="2.2" />
  </Icon>
);
export const FrameIcon = () => (
  <Icon>
    <path d="M4 6.5A1.5 1.5 0 0 1 5.5 5h13A1.5 1.5 0 0 1 20 6.5v11a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM4.5 16.5l4.5-4.5 3.5 3.5 2.5-2.5 4.5 4" />
  </Icon>
);
export const PenIcon = () => (
  <Icon>
    <path d="M5 19l1-4L16 5l3 3L9 18zM13.5 7.5l3 3" />
  </Icon>
);
/** An office building */
export const TowerIcon = () => (
  <Icon>
    <path d="M6 19.5v-14h8v14M14 10h4.5v9.5M3.5 19.5h17M9 9h2M9 12.5h2M9 16h2" />
  </Icon>
);
export const SchoolIcon = () => (
  <Icon>
    <path d="M12 5.5 21 10l-9 4.5L3 10zM6.5 12v4.5c1.5 1.3 3.4 2 5.5 2s4-.7 5.5-2V12M21 10v5" />
  </Icon>
);
export const LandmarkIcon = () => (
  <Icon>
    <path d="M4 9.5 12 5l8 4.5zM6.5 12v5M10.2 12v5M13.8 12v5M17.5 12v5M4 19.5h16" />
  </Icon>
);
export const FlagIcon = () => (
  <Icon>
    <path d="M6 20.5V4.5M6 5.5c4-2 7 2 12 0v8c-5 2-8-2-12 0" />
  </Icon>
);
export const CalendarIcon = () => (
  <Icon>
    <path d="M5 8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM5 10.5h14M9 4v3.5M15 4v3.5M9 14h.01M12 14h.01M15 14h.01" />
  </Icon>
);
export const MailIcon = () => (
  <Icon>
    <path d="M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5zM4.5 7.5 12 13l7.5-5.5" />
  </Icon>
);
/** A chat bubble with a handset */
export const ChatIcon = () => (
  <Icon>
    <path d="M4 20l1.2-4.1A8 8 0 1 1 8.2 19z" />
    <path d="M9.7 8.3H8.9c-.4 0-.8.4-.8.9a6 6 0 0 0 5.9 6c.5 0 .9-.4.9-.8v-1l-1.7-.7-.7.9a4.6 4.6 0 0 1-2.2-2.2l.9-.7z" />
  </Icon>
);
export const PersonIcon = () => (
  <Icon>
    <circle cx="12" cy="8.5" r="3.6" />
    <path d="M5 19.5c.6-3.6 3.4-5.6 7-5.6s6.4 2 7 5.6" />
  </Icon>
);
export const CaseIcon = () => (
  <Icon>
    <path d="M4 9.5A1.5 1.5 0 0 1 5.5 8h13A1.5 1.5 0 0 1 20 9.5v8a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5zM9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8M4 13h16M12 12v2" />
  </Icon>
);
export const BrushIcon = () => (
  <Icon>
    <path d="M12 3.5l7.5 4.2v8.6L12 20.5l-7.5-4.2V7.7zM4.8 7.9 12 12l7.2-4.1M12 12v8.3" />
  </Icon>
);
