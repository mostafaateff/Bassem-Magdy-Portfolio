/** From Bassem's career summary. Dates are [year, month]. */
export interface Role {
  title: string;
  company: string;
  place: string;
  from: [number, number];
  /** Leave out for the current job */
  to?: [number, number];
  work: string[];
  partners?: string[];
}

/** First job to current job */
export const roles: Role[] = [
  {
    title: 'Junior 3D graphic designer',
    company: 'Just Look Animation',
    place: 'Cairo, Egypt',
    from: [2008, 5],
    to: [2009, 8],
    work: ['Learned 3D production on commercials, animated films and episodic series.', 'First work in architectural and interior visualisation for the regional market.'],
  },
  {
    title: 'Senior 3D graphic designer',
    company: 'Magic Selection Animation Studio',
    place: 'Cairo, Egypt',
    from: [2009, 9],
    to: [2011, 2],
    work: ['Worked with more than 50 international clients across many kinds of 3D production.', 'Made short films, visual effects, animations and children’s music videos for satellite channels, along with selected interior concepts.'],
  },
  {
    title: 'Senior 3D graphic designer',
    company: 'Face Event',
    place: 'Saudi Arabia, remote',
    from: [2011, 10],
    to: [2017, 3],
    work: ['Designed and organised local and international exhibitions and conferences for major companies in Egypt, Saudi Arabia and the Gulf.', 'Built a deep knowledge of the Saudi market and its culture through work for ministries, universities, agencies and large companies.'],
  },
  {
    title: 'Lead 3D exhibition designer and team lead',
    company: 'Agencies and fabrication houses',
    place: 'Saudi Arabia, the Gulf and Egypt. Freelance, remote',
    from: [2017, 4],
    work: ['Leads design for exhibition agencies, event studios and workshops, on exhibitions, conferences and annual events.', 'Delivers complete 3D concepts and production-ready visuals on time, in step with the engineering and fabrication teams.'],
    partners: ['iCreate', 'Dar El Saqa', 'Media Land', 'Golden Goal', 'Golden Sawaed', 'Magnetic', 'Sameem El Hadth'],
  },
];

/** Chooses the icon and the colour of a plot */
export type Mark = 'brand' | 'school' | 'ministry' | 'show' | 'day' | 'meeting';

export interface Plot {
  name: string;
  mark: Mark;
  /** Place on the floor: row / column / height / width, as a CSS grid-area */
  at: string;
  /** Slug of a project in projects.ts: the plot then shows its render and opens it */
  project?: string;
}

/** A hall seven columns wide */
export const clients: Plot[] = [
  { name: 'Ons Real Estate', mark: 'brand', at: '1 / 1 / span 2 / span 3', project: 'uns' },
  { name: 'SAMI-AEC', mark: 'brand', at: '1 / 4 / span 1 / span 4', project: 'sami-eid' },
  { name: 'King Saud University', mark: 'school', at: '2 / 4 / span 1 / span 2' },
  { name: 'Jazan University', mark: 'school', at: '2 / 6 / span 1 / span 2' },
  { name: 'Northern Border University', mark: 'school', at: '3 / 1 / span 1 / span 2' },
  { name: 'Ministry of Education', mark: 'ministry', at: '3 / 3 / span 1 / span 2' },
  { name: 'Ministry of Culture', mark: 'ministry', at: '4 / 1 / span 1 / span 4' },
  { name: 'channels by stc', mark: 'brand', at: '3 / 5 / span 2 / span 3', project: 'channels-stc' },
];

/** A hall five columns wide */
export const shows: Plot[] = [
  { name: 'Saudi National Day', mark: 'day', at: '1 / 1 / span 2 / span 3', project: 'stc-national-day' },
  { name: 'Cityscape Global', mark: 'show', at: '1 / 4 / span 1 / span 2' },
  { name: 'INDEX Saudi Arabia', mark: 'show', at: '2 / 4 / span 1 / span 2' },
  { name: 'Saudi Food Expo', mark: 'show', at: '3 / 1 / span 1 / span 2' },
  { name: 'Egypt Fashion Expo', mark: 'show', at: '3 / 3 / span 1 / span 3' },
  { name: 'Hajj Conference and Exhibition', mark: 'meeting', at: '4 / 1 / span 1 / span 3' },
  { name: 'Saudi Founding Day', mark: 'day', at: '4 / 4 / span 1 / span 2' },
];
