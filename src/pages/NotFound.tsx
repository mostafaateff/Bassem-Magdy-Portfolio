import { ButtonFace } from '../components/Controls';
import { GoLink } from '../lib/transition';

export function NotFound() {
  return (
    <main className="not-found sheet" data-tone="paper">
      <h1>Page not found</h1>
      <p>There is nothing at this address.</p>
      <GoLink to="/" className="button">
        <ButtonFace>Go to the home page</ButtonFace>
      </GoLink>
    </main>
  );
}
