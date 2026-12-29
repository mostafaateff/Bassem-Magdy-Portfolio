import { useState } from 'react';
import { events, render } from '../data/projects';
import { GoLink } from '../lib/transition';
import { Arrow } from './Arrow';

/** Events stand side by side like tall doors. The one you point at opens to its full width. */
export function EventFan() {
  const [open, setOpen] = useState(0);
  return (
    <div className="fan">
      {events.map((p, i) => (
        <GoLink
          key={p.slug}
          to={`/work/${p.slug}`}
          className="fan-door"
          data-frame
          data-open={i === open}
          onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(i)}
          onFocus={(e) => e.currentTarget.matches(':focus-visible') && setOpen(i)}
          onClick={(e) => {
            // On a tablet the first tap opens the door, the second goes in. Phones show every door open
            if (i === open || window.matchMedia('(max-width: 900px)').matches) return;
            e.preventDefault();
            setOpen(i);
          }}
        >
          <img data-hero src={render(p)} alt={p.name} loading="lazy" decoding="async" />
          <span className="fan-spine" aria-hidden="true">
            {p.name}
          </span>
          <span className="fan-text">
            <span className="fan-name">{p.name}</span>
            <span>{p.line}</span>
          </span>
          <span className="round" aria-hidden="true">
            <Arrow />
          </span>
        </GoLink>
      ))}
    </div>
  );
}
