import { featured } from '../data/projects';
import { useTitle } from '../lib/title';
import { About } from '../sections/About';
import { Booths } from '../sections/Booths';
import { Events } from '../sections/Events';
import { Experience } from '../sections/Experience';
import { Opening } from '../sections/Opening';
import { Services } from '../sections/Services';
import { Walk } from '../sections/Walk';

export function Home() {
  useTitle();
  return (
    <main>
      <Opening />
      <About />
      <Walk projects={featured} title="Selected projects" gate />
      <Events />
      <Booths />
      <Services />
      <Experience />
    </main>
  );
}
