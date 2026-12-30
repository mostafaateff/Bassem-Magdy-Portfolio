/**
 * The designer's details. Jobs, clients and shows are in career.ts.
 */
export const profile = {
  firstName: 'Bassem',
  lastName: 'Magdy',
  title: 'Lead 3D exhibition designer',
  phone: '+20 100 201 1304',
  email: 'bassem.icreate@gmail.com',
  location: 'KSA',
  region: 'Working across Saudi Arabia and the Gulf',
  statement:
    'I lead the design of places where brands meet people. Exhibition stands, conferences and national events, worked out in 3D with the teams who build them, and delivered on time.',
  /** Shown as "16+", with one light per year */
  years: 16,
  yearsDetail: [
    { value: '11+', label: 'years across Saudi Arabia, the Gulf and Egypt' },
    { value: '5', label: 'years leading design teams' },
  ],
  /** `level` is out of 5 */
  tools: [
    { short: '3D', name: '3ds Max', with: 'V-Ray & Corona', level: 5 },
    { short: 'Ps', name: 'Photoshop', level: 5 },
    { short: 'Cad', name: 'AutoCAD', level: 3 },
    { short: 'Ai', name: 'Illustrator', level: 3 },
  ] as { short: string; name: string; with?: string; level: number }[],
  /** Shown in the footer when filled in, e.g. { label: 'Behance', url: 'https://…' } */
  links: [] as { label: string; url: string }[],
};

export const fullName = `${profile.firstName} ${profile.lastName}`;
/** Opens a WhatsApp chat: the app on a phone, WhatsApp Web on a computer */
export const whatsappHref = `https://wa.me/${profile.phone.replace(/\D/g, '')}`;
export const phoneHref = `tel:${profile.phone.replace(/[^+\d]/g, '')}`;
/**
 * Starts a new message to him. A phone opens its mail app. A computer opens Gmail in a new tab,
 * because mailto: does nothing there unless a mail program is set up.
 */
const touch = window.matchMedia('(pointer: coarse)').matches;
export const mailTarget = touch ? undefined : '_blank';
export const mailHref = touch
  ? `mailto:${profile.email}`
  : `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(profile.email)}`;
