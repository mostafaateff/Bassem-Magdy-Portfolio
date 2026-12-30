# Exhibition designer portfolio

React 19, TypeScript, Vite, React Router, GSAP (ScrollTrigger) and Lenis.

    npm install
    npm run dev      # local development
    npm run build    # type-check and build to dist/

## Put the real details in

`src/data/profile.ts` holds the name, title, phone, email, statement, years, software and social links. `src/data/career.ts` holds the jobs, clients and shows. A client or show with a `project` slug shows that project's render.
Also update `<title>` in `index.html`.

## Edit projects

`src/data/projects.ts` holds the text of every project. Below the texts, `order` sets the order everywhere, `featured` chooses the projects of the full-screen walk (home page and `/projects`), `featuredBooths` the booths on the home page, and `openers` the three stands on the first screen. `event: true` puts a project under Events; everything else is a booth.

`views` has one caption per extra render, in order. Each project has a folder in `public/work/<slug>/`:

| File | What it is |
| --- | --- |
| `1.webp`, `2.webp` ... | 1920x1080 renders. `1` is the hero |
| `1-sm.webp` ... | The same at 960x540 |
| `1-xs.webp` | The hero at 288x162, for the mosaic of stands on the home page |
| `above.webp` | Only for AFAQ: a cut-out from above, for the first screen |
| `stand.webp` | Optional. The stand alone on transparency, trimmed tight. Its width / height goes in `ratio`, and `notes` point out its parts (`x`, `y` from 0 to 1; `lift` is the label's height above the stand). Without it the page skips the drawing |

## Spacing, colours and type

Distances and type sizes are the `--edge`, `--col`, `--space`, `--gap` and `--t-*` variables in `src/styles/base.css`. Sections share one 12-column `.grid`.
The main colours are the variables at the top of `src/styles/base.css`: petrol, teal and paper, with gold (`--gold`) for what is active or can be pressed. `--plots` and `.sheet` draw the floor behind the sections from the logo's own shape. Headings are Instrument Serif, text is Geist.
The shader in `src/lib/scene.ts` repeats the ink colour, so change it there too.

## Structure

- `src/pages/` Home, ProjectsPage (`/projects`, the selected ones), EventsPage, BoothsPage, ProjectPage (`/work/<slug>`)
- `src/sections/` Opening, About, Walk (full-screen projects), Events, Booths, Experience (career to scale, clients and shows), Footer
- `src/lib/mark.ts` the logo's shape, and the drawing that raises it from a plan to a stand; `src/lib/intro.ts` plays it once per visit
- The logo cut out of paper before the first project is drawn by the shader in `src/lib/scene.ts`; `openSheet` in `HallView.tsx` moves it. The curtain between pages opens the same way (`drawOpening` in `mark.ts`)
- `src/components/HallView.tsx` and `src/lib/scene.ts` the change of lights between projects (WebGL2). Keeps only the nearest images in memory, lowers resolution on slow devices, shows plain images without WebGL2
- `src/lib/transition.tsx` page changes: a clicked render grows into its project page; other moves use the curtain
- `src/components/EventFan.tsx` events as doors; `src/components/BoothWall.tsx` booths as a gallery wall
- `src/components/SectionHead.tsx` the one heading used by every section and page; `TitleBlock.tsx` the facts on the first screen, with `Icons.tsx`
- `src/components/Drawing.tsx` a stand on paper with its parts pointed out
- `src/components/HallStage.tsx` the lit hall behind the footer. `public/stage/` holds the folded wall and each part of the logo as its own picture; they are added together
- `src/components/Header.tsx` the bar, its project index and the mobile menu
- `src/lib/motion.ts` smooth scroll and `useMotion`; respects reduced motion

## Logo

`public/brand/` has the mark and the full logo as SVG, for light and dark grounds. `public/og.jpg` is the picture shown when the link is shared: put the full address of the site in `og:image` in `index.html`.

## Deploy

`vercel.json` and `public/_redirects` handle direct links such as `/work/maee` on Vercel and Netlify.
For a sub-folder, build with `VITE_BASE=/folder/ npm run build`.
