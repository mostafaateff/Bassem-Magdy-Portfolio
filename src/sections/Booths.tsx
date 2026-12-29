import { BoothWall } from '../components/BoothWall';
import { ButtonFace } from '../components/Controls';
import { SectionHead } from '../components/SectionHead';
import { booths, featuredBooths } from '../data/projects';
import { GoLink } from '../lib/transition';

export function Booths() {
  return (
    <section className="booths sheet" id="booths" data-tone="paper">
      <SectionHead title="Booths" count={booths.length} lead="Exhibition stands," text="from a compact corner to a double-deck pavilion.">
        <GoLink to="/booths" className="button">
          <ButtonFace>All booths</ButtonFace>
        </GoLink>
      </SectionHead>
      <BoothWall projects={featuredBooths} />
    </section>
  );
}
