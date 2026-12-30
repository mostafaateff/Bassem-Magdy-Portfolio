export interface Note {
  x: number;
  y: number;
  title: string;
  text: string;
  /** Height of the label above the stand, in percent of the stand's width */
  lift: number;
  /** Puts the label on the left of its line */
  flip?: boolean;
}

export interface Project {
  /** Folder in public/work and the URL: /work/<slug> */
  slug: string;
  name: string;
  kind: string;
  /** Events and booths have their own pages */
  event?: true;
  /** Width divided by height of stand.webp. Leave it out when there is no cut-out: the page then skips the drawing */
  ratio?: number;
  /** Renders in the folder: 1.webp is the hero, the rest are supporting views */
  images: number;
  line: string;
  about: string;
  /** Parts pointed out on the drawing. x and y are positions on stand.webp, 0 to 1; list them left to right */
  notes?: Note[];
  /** Captions for renders 2, 3 and so on, in order */
  views: { title: string; text: string }[];
}

/** Copy describes only what the renders show. */
const all: Project[] = [
  {
    slug: 'uns', name: 'Ons', kind: 'Residential project stand', ratio: 3.86, images: 3,
    line: 'Two shells lean in and a ring of screen holds the middle.',
    about: 'Two sweeping canopies rise off the floor on either side, and a cylindrical screen floats between them above the site model. You can read it from across the hall.',
    notes: [
      { x: 0.2, y: 0.1, title: 'Leaning shell', text: 'Rises off the floor and shelters the lounge.', lift: 7 },
      { x: 0.5, y: 0.16, title: 'Ring of screen', text: 'A cylindrical LED floats over the site model.', lift: 13 },
      { x: 0.71, y: 0.62, title: 'Meeting room', text: 'Glazed, and tucked under the canopy.', lift: 7 },
    ],
    views: [
      { title: 'From above', text: 'The plan shows two lounges facing one shared centre, each sheltered by its own canopy.' },
      { title: 'From across the hall', text: 'Both shells and the ring of screen read as one shape, long before you reach the stand.' },
    ],
  },
  {
    slug: 'ktc', name: 'KTC Hospitality', kind: 'Hotel supplier stand', ratio: 2.687, images: 3,
    line: 'Hotel linen, displayed like jewellery.',
    about: 'A round pavilion for a hotel textile supplier. Curved shelves of towels and pillows glow from behind, and the product itself becomes the wall finish.',
    notes: [
      { x: 0.3, y: 0.1, title: 'Fluted light ring', text: 'Carries the name, seen from every aisle.', lift: 9 },
      { x: 0.655, y: 0.47, title: 'Curved shelving', text: 'Stock stays in view all the way round.', lift: 11.5 },
      { x: 0.895, y: 0.84, title: 'Open corners', text: 'Meetings sit outside.', lift: 3, flip: true },
    ],
    views: [
      { title: 'From above', text: 'A round roof covers the display and the desk. Tables sit outside it, on the open corners.' },
      { title: 'The curved shelves', text: 'Shelving follows the wall all the way round, so stock is always in view from the aisle.' },
    ],
  },
  {
    slug: 'afaq', name: 'AFAQ', kind: 'Real estate pavilion', ratio: 2.355, images: 4,
    line: 'The wave in the logo becomes the building.',
    about: 'AFAQ’s mark is a stack of waves, so the stand is too. Oak walls step up in one continuous curve, a hanging fascia repeats it overhead, and a lit stair leads to a lounge on the upper deck.',
    notes: [
      { x: 0.075, y: 0.84, title: 'Site models', text: 'Three of them, each on its own ring.', lift: 12 },
      { x: 0.38, y: 0.07, title: 'Hanging fascia', text: 'Repeats the wave overhead.', lift: 12 },
      { x: 0.8, y: 0.34, title: 'Upper deck', text: 'A lounge reached by a lit stair.', lift: 5, flip: true },
    ],
    views: [
      { title: 'From above', text: 'Three site models sit on their own rings, with the lounge tucked behind the wave wall.' },
      { title: 'The stair', text: 'Lit treads curve up to the upper deck, with seating in the space below.' },
      { title: 'The coffee bar', text: 'A stone counter against the brand’s purple, away from the busy side of the stand.' },
    ],
  },
  {
    slug: 'folk', name: 'Folk Maritime', kind: 'Shipping company stand', ratio: 2.518, images: 3,
    line: 'Container walls and a wake of green light.',
    about: 'Corrugated green walls borrow from shipping containers. Three bands of LED run across the floor and climb the end wall, like a wake behind a ship.',
    notes: [
      { x: 0.2, y: 0.27, title: 'Gateway', text: 'A green arch marks the way in.', lift: 8 },
      { x: 0.55, y: 0.46, title: 'Container walls', text: 'Corrugated, like the cargo they borrow from.', lift: 12 },
      { x: 0.82, y: 0.6, title: 'LED wake', text: 'Light climbs the wall.', lift: 4, flip: true },
    ],
    views: [
      { title: 'The second side', text: 'A world map and an oversized panel tell the company’s story to the other aisle.' },
      { title: 'From above', text: 'Two entrances cross at the middle, and the walls between them divide the stand.' },
    ],
  },
  {
    slug: 'tanafs', name: 'Tanafs evening', kind: 'Outdoor event', event: true, ratio: 1.646, images: 7,
    line: 'Violet light under the palms.',
    about: 'An open-air evening. Guests pass between curved walls, through a corridor of mirrored panels, and out to a lawn of sofas under hanging lanterns.',
    notes: [
      { x: 0.11, y: 0.05, title: 'White canopies', text: 'Two long roofs frame the walk in.', lift: 5 },
      { x: 0.43, y: 0.7, title: 'Reception', text: 'Hosts meet guests at the end of the corridor.', lift: 14 },
      { x: 0.64, y: 0.87, title: 'Lit spiral', text: 'The event’s emblem, drawn in the floor.', lift: 5 },
    ],
    views: [
      { title: 'The lawn', text: 'White sofas spread across the grass under strings of glowing lanterns.' },
      { title: 'The bench wall', text: 'Curved seating, lit from beneath, with a screen of light between the two halves.' },
      { title: 'The arrival', text: 'Flags and uplit palms lead guests towards the gate.' },
      { title: 'The photo wall', text: 'A raised stage and a patterned backdrop, ready for the camera.' },
      { title: 'The welcome path', text: 'Slim points of light line the way to the greeting wall.' },
      { title: 'The curved walls', text: 'Violet and white panels lead to one long bright screen.' },
    ],
  },
  {
    slug: 'maee', name: 'Maee Center', kind: 'Government stand', ratio: 2.074, images: 3,
    line: 'Everything ripples out from the centre.',
    about: 'The water efficiency centre gets a plan drawn like a ripple. A curved lounge sits in the middle, and urban, agricultural and industrial zones circle it on rings of light set in the floor.',
    notes: [
      { x: 0.145, y: 0.2, title: 'Three zones', text: 'Urban, agricultural and industrial.', lift: 6 },
      { x: 0.4, y: 0.05, title: 'Lounge at the core', text: 'A private room inside the drum.', lift: 6 },
      { x: 0.78, y: 0.92, title: 'Rings of light', text: 'Set in the floor, spreading from the centre.', lift: 6 },
    ],
    views: [
      { title: 'The plan', text: 'Seen from directly above, the rings of light read as a ripple around the lounge.' },
      { title: 'The outer walls', text: 'Curved panels carry each zone’s story and still leave clear ways in.' },
    ],
  },
  {
    slug: 'sca', name: 'Saudi Contractors Authority', kind: 'Government stand', ratio: 1.464, images: 3,
    line: 'Two raking columns meet at the corner.',
    about: 'The corner is held up by two angled green fins that nearly touch at the floor. The dots from the authority’s emblem run along their edges and onto the desk.',
    notes: [
      { x: 0.12, y: 0.215, title: 'Emblem dots', text: 'On every edge.', lift: 4 },
      { x: 0.4, y: 0.62, title: 'Raking fins', text: 'Two columns that nearly meet at the floor.', lift: 9 },
      { x: 0.8, y: 0.45, title: 'LED wall', text: 'A skyline behind the lounge.', lift: 4 },
    ],
    views: [
      { title: 'The front', text: 'The canopy runs down into the column in one line, with the screen wall behind it.' },
      { title: 'The lounge', text: 'Soft seating behind the columns, open to the hall on two sides.' },
    ],
  },
  {
    slug: 'wawan', name: 'Wawan Gym', kind: 'Fitness brand stand', ratio: 2.812, images: 3,
    line: 'A gym you can lift.',
    about: 'Perforated metal, black panels and yellow edges at gym scale. The reception desk is a dumbbell, a giant barbell waits to be photographed under, and a Play & Win wall keeps people on the stand.',
    notes: [
      { x: 0.3, y: 0.2, title: 'Perforated metal', text: 'Lit along its edges.', lift: 8 },
      { x: 0.53, y: 0.86, title: 'Dumbbell desks', text: 'Reception, shaped like the product.', lift: 8 },
      { x: 0.745, y: 0.62, title: 'Product wall', text: 'Stock on show beside the entrance.', lift: 4 },
    ],
    views: [
      { title: 'The stage side', text: 'A stage, a drinks bar and a Play & Win wall share one long front.' },
      { title: 'The barbell', text: 'A giant barbell at the height of a real lift. Stand under it and take the photo.' },
    ],
  },
  {
    slug: 'berain', name: 'Berain', kind: 'Consumer brand stand', ratio: 1.629, images: 3,
    line: 'A single drop of water, drawn in light.',
    about: 'An open stand for a bottled water brand. A glowing drop marks the back wall, a glass room sits in front of it, and two VR stations meet visitors at the edge.',
    notes: [
      { x: 0.145, y: 0.62, title: 'VR stations', text: 'Two of them, right at the aisle.', lift: 2 },
      { x: 0.6, y: 0.4, title: 'A drop of light', text: 'The focal point of the back wall.', lift: 13 },
      { x: 0.82, y: 0.22, title: 'Fluted column', text: 'Holds the screen at the corner.', lift: 4 },
    ],
    views: [
      { title: 'From the corner', text: 'Two open sides, with the desk placed where visitors first arrive.' },
      { title: 'The front', text: 'The drop glows at the centre, framed by planting and glass.' },
    ],
  },
  {
    slug: 'wakan-muheer', name: 'Wakan and Muheer', kind: 'Double-deck real estate pavilion', images: 3,
    line: 'One white sail carries two names.',
    about: 'Two property brands share a double-deck pavilion under a single curved fascia. The screen wraps with it, a stair climbs to an open lounge, and round tables carry the site models below.',
    views: [
      { title: 'The long side', text: 'The fascia runs the full width, with the lounge and its hanging globes right behind it.' },
      { title: 'The stair', text: 'Visitors go up from the open corner, past the site models.' },
    ],
  },
  {
    slug: 'hail', name: 'Hail Region', kind: 'Government stand', images: 3,
    line: 'Sand, stone and dry grass, brought indoors.',
    about: 'A stand for the region’s development authority, coloured like its landscape. Walls curve like worn rock, dry planting hangs under a round sign, and arched niches open onto photographs of the place.',
    views: [
      { title: 'The canyon wall', text: 'A curved wall gives one whole face to the rock, framed by a line of light.' },
      { title: 'The niches', text: 'Arched panels tell the region’s story to visitors walking by.' },
    ],
  },
  {
    slug: 'alinma', name: 'Alinma Bank', kind: 'Bank stand', images: 3,
    line: 'A zigzag in white and copper, under a navy roof.',
    about: 'Folded columns hold up a thin navy roof edged with light. Desks take the shape of the bank’s own mark, and self-service kiosks stand at the open edges, first in reach from the aisle.',
    views: [
      { title: 'The narrow end', text: 'White on the outside, copper on the inside. The fold shows both.' },
      { title: 'The other long side', text: 'Meeting tables sit between the columns, open to the hall.' },
    ],
  },
  {
    slug: 'dar-wa-emaar', name: 'Dar wa Emaar', kind: 'Real estate stand', images: 3,
    line: 'Stone, timber and one very orange screen.',
    about: 'Quiet materials do most of the work: a stone wall, oak slats, planters and greenery hanging from the ceiling. The orange logo, cut out and lit, does the rest.',
    views: [
      { title: 'The front', text: 'A villa fills the screen at the back, framed by the oak and the stone.' },
      { title: 'The portal', text: 'A grey gate marks the second side, with lights set into its surface.' },
    ],
  },
  {
    slug: 'sce', name: 'Saudi Council of Engineers', kind: 'Government stand', images: 3,
    line: 'A white ribbon that opens like a curtain.',
    about: 'A white band edged in gold sweeps over the screens, then lifts to let visitors in. Behind it is an open floor of tables and lounges, with a faceted desk at the centre.',
    views: [
      { title: 'From above', text: 'The ribbon closes into a ring over the desk. Timber paths lead in from the corners.' },
      { title: 'The corner', text: 'A planted ramp rises with the band, and the kiosk stands right on the aisle.' },
    ],
  },
  {
    slug: 'weqaya', name: 'Weqaya', kind: 'Public health stand', images: 3,
    line: 'A frame of green light above a clear white room.',
    about: 'The public health authority gets a stand that feels open and easy to enter. A green light box hangs overhead as the landmark, and desks and kiosks wait on every side.',
    views: [
      { title: 'The front', text: 'Travel advice on the screen, with a desk on either side of the way in.' },
      { title: 'The other corner', text: 'Low lines of light mark the edge without closing it.' },
    ],
  },
  {
    slug: 'al-saedan', name: 'Al Saedan', kind: 'Real estate stand', ratio: 1.48, images: 3,
    line: 'A golden frame around a living room.',
    about: 'Gold portals step inwards, each with its line of light, towards a lounge that feels like home. Site models stand at the front, so the conversation starts before anyone sits down.',
    notes: [
      { x: 0.1, y: 0.13, title: 'Golden portals', text: 'Step inwards, each with a line of light.', lift: 9 },
      { x: 0.52, y: 0.36, title: 'Lounge', text: 'Soft seating around one screen.', lift: 13 },
      { x: 0.91, y: 0.77, title: 'Welcome desk', text: 'At the open corner.', lift: 4 },
    ],
    views: [
      { title: 'The fins', text: 'Three tall gold fins show the projects to the aisle and screen the lounge behind them.' },
      { title: 'The corner', text: 'Fins on one side, open portals on the other.' },
    ],
  },
  {
    slug: 'channels-stc', name: 'Channels by stc', kind: 'Multi-brand stand', images: 3,
    line: 'Four brands, one address.',
    about: 'A central tower carries the main name. Around it, four partner brands each get a counter, a screen and a table of their own, and share one lounge along the back wall.',
    views: [
      { title: 'The front', text: 'The plan is symmetrical, so no partner stands behind another.' },
      { title: 'From above', text: 'Counters at the corners, tower in the middle, lounge along the back.' },
    ],
  },
  {
    slug: 'thimarya', name: 'Thimarya', kind: 'Real estate stand', images: 3,
    line: 'A long white floor with nothing in the way.',
    about: 'The stand stays low and open from end to end. Oak and navy walls hold the centre, a large screen shows the development, and models, tables and lounges spread along the floor.',
    views: [
      { title: 'The coffee bar', text: 'A navy counter at the short end, with seating beside it.' },
      { title: 'The oak step', text: 'Light runs under a timber step that ties the wall, the desk and the planting together.' },
    ],
  },
  {
    slug: 'afaq-compact', name: 'AFAQ corner', kind: 'Compact real estate stand', ratio: 1.628, images: 3,
    line: 'The big idea, on a small plot.',
    about: 'The same waves as the AFAQ pavilion, folded into one corner. They shape the top of the wall, cross it as white lines and turn into relief on the desk.',
    notes: [
      { x: 0.25, y: 0.2, title: 'Wave wall', text: 'The logo’s lines, cut into its top edge.', lift: 7 },
      { x: 0.64, y: 0.72, title: 'Relief desk', text: 'The same waves, carved.', lift: 10 },
      { x: 0.94, y: 0.42, title: 'Touch kiosk', text: 'Right at the aisle.', lift: -5, flip: true },
    ],
    views: [
      { title: 'The front', text: 'Desk on one side, kiosk on the other, and a table for two between them.' },
      { title: 'The open side', text: 'Planting softens the corner where the walls meet.' },
    ],
  },
  {
    slug: 'alinma-compact', name: 'Alinma corner', kind: 'Compact bank stand', images: 3,
    line: 'One sheet of white, folded into a house.',
    about: 'Walls and roof read as a single folded surface, with light running along every crease. Navy louvres close one side, and a faceted desk answers the shape above it.',
    views: [
      { title: 'The outside', text: 'The outer wall is clad in overlapping panels that catch the light.' },
      { title: 'The open side', text: 'The roof slopes down towards the desk and frames the view in.' },
    ],
  },
  {
    slug: 'plantex', name: 'Plantex', kind: 'Agriculture stand', ratio: 1.418, images: 3,
    line: 'Deep green, rounded like a leaf.',
    about: 'A green fascia with soft corners wraps the stand and lifts the logo above it. Shelves for products line the edges, and tables fill the bright room inside.',
    notes: [
      { x: 0.12, y: 0.45, title: 'Product shelves', text: 'Open to the aisle.', lift: 4 },
      { x: 0.4, y: 0.35, title: 'Screen wall', text: 'Behind the desk.', lift: 10 },
      { x: 0.93, y: 0.18, title: 'Rounded fascia', text: 'Carries the logo.', lift: 2, flip: true },
    ],
    views: [
      { title: 'The corner', text: 'The fascia turns the corner in one curve, with a sign on each side.' },
      { title: 'The lounge', text: 'Armchairs sit under the opening, behind a wall of product panels.' },
    ],
  },
  {
    slug: 'comate', name: 'Comate', kind: 'Technical equipment stand', images: 3,
    line: 'One white line, drawn all the way round.',
    about: 'A white frame climbs, folds and comes back down without a break. Oak walls sit inside it with the company’s name and the brands it represents.',
    views: [
      { title: 'From above', text: 'There is no roof. The frame alone gives the stand its outline.' },
      { title: 'The second side', text: 'Counters follow the frame, with the lounge at the centre.' },
    ],
  },
  {
    slug: 'mada', name: 'Mada Properties', kind: 'Real estate stand', images: 3,
    line: 'Black walls, cut open by light.',
    about: 'An angular line of light opens a dark box and shows the warm room inside. Oak runs from the wall to the desk, with a coffee corner at one end and a lounge at the other.',
    views: [
      { title: 'The front', text: 'The green mark sits beside the opening, large enough to read across the hall.' },
      { title: 'From above', text: 'A band of oak marks the edge of the floor and carries on over the roof.' },
    ],
  },
  {
    slug: 'salasa', name: 'Salasa', kind: 'Logistics stand', images: 3,
    line: 'A warehouse shelf you can walk up to.',
    about: 'Parcels fill the shelves, and a giant box has just been opened on the roof. Green light traces every edge, like the route of a delivery.',
    views: [
      { title: 'The front', text: 'The desk sits in the middle, with the whole wall of parcels behind it.' },
      { title: 'The meeting side', text: 'Seats line up behind a low wall that carries the message.' },
    ],
  },
  {
    slug: 'greening', name: 'National Greening Program', kind: 'Government stand', images: 3,
    line: 'A tree grows through the roof.',
    about: 'The programme plants trees, so the stand does too. One rises through an opening in the roof, columns are covered in planting, and the floor is grass.',
    views: [
      { title: 'From above', text: 'The roof curves around the tree at one end and a hanging garden at the other.' },
      { title: 'The lounge', text: 'Seats gather under a ring of planting and warm light.' },
    ],
  },
  {
    slug: 'wadi-alsafoh', name: 'Wadi Alsafoh', kind: 'Agriculture stand', ratio: 1.565, images: 3,
    line: 'Two leaves that open onto the stand.',
    about: 'The fascia is cut like a pair of leaves, parting over the entrance. Curved green shelves stand at the corners, and the round logo returns as a sign, a wall and a desk.',
    notes: [
      { x: 0.24, y: 0.06, title: 'Round sign', text: 'The logo, lit on its own disc.', lift: 4 },
      { x: 0.7, y: 0.17, title: 'Leaf fascia', text: 'Parts over the way in.', lift: 9 },
      { x: 0.96, y: 0.5, title: 'Shelving columns', text: 'One at each corner.', lift: 4, flip: true },
    ],
    views: [
      { title: 'The corner', text: 'Shelves curve around the column, with stock in reach from two aisles.' },
      { title: 'The logo wall', text: 'A lit disc fills one side and marks the stand from a distance.' },
    ],
  },
  {
    slug: 'talemia', name: 'Talemia Ramadan evening', kind: 'Seaside gathering', event: true, images: 5,
    line: 'A crescent of light by the sea.',
    about: 'An annual gathering in Ramadan, set among palms at dusk. Guests pass through a layered gate, follow a line of flags and lanterns, and find places to stop for a photo along the way.',
    views: [
      { title: 'The sign', text: 'Free-standing letters between two towers of cubes, each with lanterns inside.' },
      { title: 'The path', text: 'Flags and lit cubes follow the curve of the walk down to the gate.' },
      { title: 'The arches', text: 'Outlined in light, with room to stand inside.' },
      { title: 'The crescent', text: 'A moon and star at the height of a person, made for photos.' },
    ],
  },
  {
    slug: 'sami-eid', name: 'SAMI Eid gathering', kind: 'Company celebration', event: true, images: 5,
    line: 'Eid patterns, traced in yellow light.',
    about: 'A family of pieces for a company’s Eid gathering. Arches, circles and woven patterns repeat across the gate, the sweets table, the photo spot and the signs, so everything belongs together.',
    views: [
      { title: 'The gate', text: 'A full circle of light, cut through a patterned wall.' },
      { title: 'The sweets table', text: 'Plinths at different heights in front of a double arch.' },
      { title: 'The photo seat', text: 'Sit inside the ring, and the arch becomes the background.' },
      { title: 'The signs', text: 'Bent arrows point the way to lunch, games and gatherings.' },
    ],
  },
  {
    slug: 'stc-national-day', name: 'Channels National Day', kind: 'National day celebration', event: true, images: 6,
    line: 'You walk in through the map.',
    about: 'A Saudi National Day celebration in a glass atrium. The gate is the map of the Kingdom, and inside it coffee, heritage displays and photo spots line a walk between palm trees.',
    views: [
      { title: 'The coffee bar', text: 'Saudi coffee served in front of arched shelves, with a giant pot on the counter.' },
      { title: 'The second gate', text: 'Stepped like the edge of a traditional roof, and lit in green.' },
      { title: 'The stands', text: 'Rounded shelves sit along the walk, with the display behind them.' },
      { title: 'The cubes', text: 'A wall of patterned boxes in the colours of the campaign.' },
      { title: 'The ring', text: 'A round photo seat between the palms.' },
    ],
  },
  {
    slug: 'sami-summer', name: 'SAMI summer day', kind: 'Company celebration', event: true, images: 2,
    line: 'A beach, indoors.',
    about: 'Colourful canopies fill the ceiling, an ice cream cart waits at one end, and a beach set with surfboards and loungers sits at the other.',
    views: [{ title: 'Create your hat', text: 'Bamboo tables for a workshop, with the hats on show behind them.' }],
  },
];

/** Order in the menu, on /events and /booths, and in the suggestions under a project. A project missing from this list is not shown. */
const order = [
  'uns', 'wakan-muheer', 'tanafs', 'afaq', 'alinma', 'greening', 'stc-national-day', 'sce', 'folk', 'al-saedan',
  'maee', 'hail', 'talemia', 'ktc', 'wadi-alsafoh', 'sca', 'weqaya', 'dar-wa-emaar', 'sami-eid', 'channels-stc',
  'salasa', 'thimarya', 'wawan', 'comate', 'sami-summer', 'berain', 'mada', 'plantex', 'alinma-compact', 'afaq-compact',
];

const pick = (...slugs: string[]) => slugs.map((slug) => all.find((p) => p.slug === slug)!);

export const projects = pick(...order);
export const events = projects.filter((p) => p.event);
export const booths = projects.filter((p) => !p.event);

/** The projects shown one at a time on the home page and on /projects. */
export const featured = pick('uns', 'tanafs', 'alinma', 'wawan');
export const featuredBooths = pick('al-saedan', 'wadi-alsafoh', 'hail', 'sce', 'weqaya', 'maee', 'greening');

export function bySlug(slug: string | undefined) {
  return projects.find((p) => p.slug === slug);
}

const base = import.meta.env.BASE_URL;
/** Full 16:9 render. `small` is 960px wide. */
export const render = (p: Project, n = 1, small = false) => `${base}work/${p.slug}/${n}${small ? '-sm' : ''}.webp`;
/** The hero at 288px, for the small mosaic of stands. */
export const thumb = (p: Project) => `${base}work/${p.slug}/1-xs.webp`;
/** The stand alone on transparency, trimmed tight. */
export const stand = (p: Project) => `${base}work/${p.slug}/stand.webp`;

export interface Opener {
  project: Project;
  /** The cut-out and its width divided by its height */
  image: string;
  ratio: number;
  notes: Note[];
}

/** Stands that take turns on the opening screen, each on its own cut-out. */
export const openers: Opener[] = [
  {
    project: bySlug('wakan-muheer')!,
    image: `${base}work/wakan-muheer/stand.webp`,
    ratio: 2.104,
    notes: [
      { x: 0.17, y: 0.24, title: 'Screen fascia', text: 'The picture bends with the curve.', lift: 1.5 },
      { x: 0.4, y: 0.58, title: 'Open lounge', text: 'An upper deck behind glass.', lift: 4.5 },
      { x: 0.84, y: 0.83, title: 'Site models', text: 'On round tables, lit from below.', lift: 0.5, flip: true },
    ],
  },
  {
    project: bySlug('afaq')!,
    image: `${base}work/afaq/above.webp`,
    ratio: 1.495,
    notes: [
      { x: 0.1, y: 0.2, title: 'Oak wave wall', text: 'Folds over the lounge.', lift: 1 },
      { x: 0.42, y: 0.15, title: 'Hanging fascia', text: 'Repeats the wave overhead.', lift: 6.5 },
      { x: 0.89, y: 0.47, title: 'Site models', text: 'Each on its own ring.', lift: 1.5, flip: true },
    ],
  },
  { project: bySlug('folk')!, image: stand(bySlug('folk')!), ratio: bySlug('folk')!.ratio!, notes: bySlug('folk')!.notes!.map((n, i) => ({ ...n, lift: [1.5, 4.5, 0.5][i] })) },
];
