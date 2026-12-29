/**
 * The logo: a B drawn as the floor plan of a stand. Three plots with two aisles between them.
 * Raised into 3D, the same plan becomes a wall, a lit room and an open deck.
 */
export const MARK = { width: 92, height: 116 };

/** Flat outlines, as SVG paths */
export const plots = {
  wall: 'M0 0h26v116H0z',
  room: 'M34 0h23a27 27 0 0 1 0 54H34z',
  deck: 'M34 62h31a27 27 0 0 1 0 54H34z',
};

const cut = new Path2D(plots.wall + plots.room + plots.deck);

type Point = [number, number];
const bowl = (y: number, x: number): Point[] => [
  [34, y],
  ...Array.from({ length: 41 }, (_, i): Point => [x + 27 * Math.sin((Math.PI * i) / 40), y + 27 - 27 * Math.cos((Math.PI * i) / 40)]),
  [34, y + 54],
];
const solids = [
  { points: [[0, 0], [26, 0], [26, 116], [0, 116]] as Point[], height: 48, tone: 'wall' as const },
  { points: bowl(0, 57), height: 32, tone: 'room' as const },
  { points: bowl(62, 65), height: 9, tone: 'deck' as const },
];

export interface BuildState {
  /** 0 to 1: the plan being drawn as a line */
  line: number;
  /** 0 to 1: the plots filling in */
  fill: number;
  /** 0 to 1: the camera going from the plan to the stand, and the plots going up */
  rise: number;
}

/** [top, side facing left, side facing right] */
const tones = { wall: ['#f6faf9', '#9cc0c0', '#6f9a9d'], room: ['#7fd0cb', '#35a29f', '#1b7a7c'], deck: ['#e2f0ee', '#a9cccb', '#7fa9ab'] };

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
function mix(a: string, b: string, t: number) {
  const [x, y] = [channels(a), channels(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(' ')})`;
}

/** Draws one frame of the plan becoming a stand, centred in the canvas. */
export function drawBuild(canvas: HTMLCanvasElement, state: BuildState) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const [w, h] = [canvas.clientWidth, canvas.clientHeight];
  if (canvas.width !== Math.round(w * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, w, h);

  const { rise } = state;
  const turn = rise * 0.62;
  const tilt = rise * 0.95;
  const scale = (h / 150) * (1 - rise * 0.04);
  const [sin, cos, up, down] = [Math.sin(turn), Math.cos(turn), Math.sin(tilt), Math.cos(tilt)];
  const place = (x: number, y: number, z: number): Point => {
    const [u, v] = [x - 46, y - 58];
    return [w / 2 + (u * cos - v * sin) * scale, h / 2 + rise * 14 * scale + ((u * sin + v * cos) * down - z * up) * scale];
  };
  const trace = (points: Point[]) => {
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
  };

  if (state.fill < 1 && state.line > 0) {
    ctx.strokeStyle = '#7fd0cb';
    ctx.lineWidth = 1.5;
    for (const { points } of solids) {
      const shape = points.map(([x, y]) => place(x, y, 0));
      const length = shape.reduce((sum, p, i) => sum + Math.hypot(p[0] - shape[(i + 1) % shape.length][0], p[1] - shape[(i + 1) % shape.length][1]), 0);
      ctx.setLineDash([length * state.line, length]);
      trace(shape);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }

  // Far plots first. The wall stands behind the others from this side
  ctx.globalAlpha = state.fill;
  solids.forEach(({ points, height, tone }, index) => {
    // One plot after another
    const grown = Math.min(1, Math.max(0, rise * 1.3 - index * 0.13));
    const z = height * grown;
    const [top, left, right] = tones[tone];
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length];
      const [nx, ny] = [b[1] - a[1], a[0] - b[0]];
      const size = Math.hypot(nx, ny);
      // Only the sides that face the camera
      if (!size || z < 0.2 || nx * sin + ny * cos <= 0) return;
      const facing = (nx * cos - ny * sin) / size;
      ctx.fillStyle = ctx.strokeStyle = mix(left, right, facing * 0.5 + 0.5);
      ctx.lineWidth = 0.6;
      trace([place(...a, 0), place(...b, 0), place(...b, z), place(...a, z)]);
      ctx.fill();
      ctx.stroke();
    });
    ctx.fillStyle = tone === 'room' ? mix('#35a29f', top, rise) : top;
    trace(points.map(([x, y]) => place(x, y, z)));
    ctx.fill();
  });
  ctx.globalAlpha = 1;
}

/**
 * A petrol sheet with the logo cut out of it, over whatever is behind the canvas. At 0 the opening
 * lies exactly on the flat logo of drawBuild, at 1 the reader has walked through it.
 */
export function drawOpening(canvas: HTMLCanvasElement, logo: DOMRect, t: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
  const [w, h] = [canvas.clientWidth, canvas.clientHeight];
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalCompositeOperation = 'copy';
  // The same light as .curtain in the stylesheet: on a phone it sits exactly behind the logo
  const phone = w <= 900;
  const [middle, reach] = phone ? [h / 2, w * 0.72] : [h * 0.4, w * 0.45];
  const light = ctx.createRadialGradient(w / 2, middle, 0, w / 2, middle, reach);
  light.addColorStop(0, '#0b4352');
  light.addColorStop(1, '#06242d');
  ctx.fillStyle = light;
  ctx.fillRect(0, 0, w, h);

  const first = logo.height / 150;
  // The point that stays in place: the middle of the lower plot
  const x = logo.left + logo.width / 2 + 13 * first;
  const y = logo.top + logo.height / 2 + 31 * first;
  const last = Math.max(x / 23, (w - x) / 21, y / 21, (h - y) / 21) * 1.12;
  const size = first * (last / first) ** t;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.translate(-59, -89);
  ctx.fill(cut);
}
