import { BoothWall } from '../components/BoothWall';
import { SectionHead } from '../components/SectionHead';
import { booths } from '../data/projects';
import { useTitle } from '../lib/title';

export function BoothsPage() {
  useTitle('Booths');
  return (
    <main className="booths page sheet" data-tone="paper">
      <SectionHead title="Booths" count={booths.length} lead="Exhibition stands," text="from a compact corner to a double-deck pavilion." main />
      <BoothWall projects={booths} />
    </main>
  );
}
