import { ButtonFace } from '../components/Controls';
import { EventFan } from '../components/EventFan';
import { SectionHead } from '../components/SectionHead';
import { events } from '../data/projects';
import { GoLink } from '../lib/transition';

export function Events() {
  return (
    <section className="events dark" id="events" data-tone="ink">
      <SectionHead title="Events" count={events.length} lead="Gatherings, celebrations and national days," text="designed from the gate to the last photo spot.">
        <GoLink to="/events" className="button">
          <ButtonFace>All events</ButtonFace>
        </GoLink>
      </SectionHead>
      <EventFan />
    </section>
  );
}
