import { reducedMotion } from './motion';

/** The logo is built once per visit, before the first page. Pages wait for it with afterIntro. */
const seen = () => {
  try {
    return Boolean(sessionStorage.getItem('intro'));
  } catch {
    return false;
  }
};

let playing = !reducedMotion && !seen();
const waiting = new Set<() => void>();

export const introPlays = () => playing;

/** Makes the next page wait too, while the curtain between two pages is closed */
export const holdPage = () => void (playing = true);

export function endIntro() {
  if (!playing) return;
  playing = false;
  try {
    sessionStorage.setItem('intro', '1');
  } catch {
    // Private windows may refuse: the intro then plays on every load
  }
  waiting.forEach((run) => run());
  waiting.clear();
}

/** Runs now, or as soon as the curtain starts to lift. Returns a way to cancel. */
export function afterIntro(run: () => void) {
  if (!playing) run();
  else waiting.add(run);
  return () => void waiting.delete(run);
}
