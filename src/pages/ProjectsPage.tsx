import { featured } from '../data/projects';
import { useTitle } from '../lib/title';
import { Walk } from '../sections/Walk';

export function ProjectsPage() {
  useTitle('Projects');
  return (
    <main>
      <Walk projects={featured} title="Projects" main />
    </main>
  );
}
