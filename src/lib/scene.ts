/**
 * Moves between full-screen renders the way a hall changes over at night: the floodlights over one
 * stand go down until only its screens and light lines are left, then the next stand's own lights
 * come up first and the floodlights follow. The renders themselves are never bent or displaced.
 */
export interface SceneState {
  /** Image on screen */
  a: number;
  /** Image taking over */
  b: number;
  /** 0 shows only `a`, 1 shows only `b` */
  mix: number;
  /** 1 moves forward through the list, -1 back: the light travels the same way */
  way: number;
  /** How far the camera has moved into each image, 0 to 1 */
  za: number;
  zb: number;
  /** Pointer drift, -1 to 1 */
  x: number;
  y: number;
  /** The sheet with the logo cut out of it: size of one logo unit in pixels, 0 when there is no sheet */
  cut: number;
  /** Where the middle of the lower plot sits, in pixels from the top left */
  cutX: number;
  cutY: number;
  /** Middle of the logo before it starts to grow */
  holdX: number;
  holdY: number;
  /** Size of the image behind the sheet, 1 fills the screen */
  view: number;
  /** Where the picture sits in the canvas: its middle and its height, both as a share of the canvas height */
  picY: number;
  picH: number;
  /** 1 keeps every edge of the picture in view, 0 lets it fill its place and lose its sides */
  whole: number;
  /** Two views trading places: how far `b` has grown out of `slot` over `a`, 0 to 1. Below 0 the light does the change */
  fly: number;
  /** The small frame `b` comes from and `a` goes to, in pixels: left, top, width, height */
  slot: [number, number, number, number];
}

/** Size of the picture while it is held inside the logo */
export const HELD = 0.68;

const VERTEX = `#version 300 es
in vec2 p; out vec2 v;
void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D ia, ib;
uniform vec2 res, drift;
uniform float t, za, zb, way, cut, view, dpr, whole, fly;
uniform vec2 aim, hold, pic;
uniform vec4 slot;
const float HELD = ${HELD.toFixed(2)};
const vec3 LUMA = vec3(.3, .59, .11);

float box(vec2 p, vec2 a, vec2 b) {
  vec2 d = abs(p - (a + b) * .5) - (b - a) * .5;
  return length(max(d, 0.)) + min(max(d.x, d.y), 0.);
}
float bowl(vec2 p, float y, float x) {
  return min(box(p, vec2(34., y), vec2(x, y + 54.)), max(length(p - vec2(x, y + 27.)) - 27., 34. - p.x));
}
// Distance to the logo in its own units, negative inside
float logo(vec2 p) {
  return min(box(p, vec2(0.), vec2(26., 116.)), min(bowl(p, 0., 57.), bowl(p, 62., 65.)));
}

vec2 frame(float z) {
  float ratio = res.x / (res.y * pic.y) / (16. / 9.);
  vec2 uv = vec2(v.x - .5, (1. - v.y - pic.x) / pic.y);
  if (whole > 0.) return .5 + uv * vec2(ratio, 1.);
  uv *= ratio > 1. ? vec2(1., 1. / ratio) : vec2(ratio, 1.);
  // While the sheet is closed the whole picture is held inside the logo, and grows with it
  if (cut > 0.) {
    vec2 at = vec2(v.x, 1. - v.y) - .5 - (hold / res - .5) * (1. - view) / (1. - HELD);
    uv = at / view * (ratio > 1. ? vec2(1., 1. / ratio) : vec2(ratio, 1.));
  }
  return .5 + uv / (1.015 + .055 * z) + drift;
}

// level 1 is the render as it is. Lower levels fade the dim parts first, so light sources go last
vec3 lit(sampler2D img, vec2 uv, float level) {
  vec3 c = texture(img, uv, -.5).rgb;
  if (level >= 1.) return c;
  if (level <= 0.) return vec3(0.);
  float l = max(dot(c, LUMA), max(c.r, max(c.g, c.b)) * .82);
  float off = 1. - level;
  vec3 kept = c * pow(l + .02, off * 5.) * smoothstep(0., .22, level);
  // Air around the lights that are still on
  vec3 air = textureLod(img, uv, 5.5).rgb;
  return kept + air * air * off * smoothstep(0., .4, level) * .5;
}

// The render, and around it the light it throws on the hall: itself, mirrored and out of focus
vec3 show(sampler2D img, vec2 uv, float level) {
  vec2 past = max(abs(uv - .5) - .5, 0.);
  if (whole <= 0. || past.x + past.y <= 0.) return lit(img, uv, level);
  vec2 m = 1. - abs(1. - mod(uv, 2.));
  vec3 soft = vec3(0.);
  for (int i = 0; i < 8; i++) {
    float a = float(i) * .7854;
    soft += textureLod(img, m + vec2(cos(a) * .045, sin(a) * .08), 5.).rgb;
  }
  float near = exp(-3.2 * (past.y + past.x * 1.78));
  return mix(vec3(.0235, .1412, .1765), soft / 8., near * .62) * level;
}

// One of the two renders on its way between the small frame and its full place
vec4 card(sampler2D img, vec2 px, float full, float z, float round) {
  vec4 room = vec4(0., (pic.x - pic.y * .5) * res.y, res.x, pic.y * res.y);
  vec4 r = mix(slot, room, full);
  float ratio = r.z / r.w / (16. / 9.);
  vec2 uv = ((px - r.xy) / r.zw - .5) * (ratio > 1. ? vec2(1., 1. / ratio) : vec2(ratio, 1.));
  // Ends exactly where the resting picture is, camera and all
  float still = whole > 0. ? 0. : full;
  uv = .5 + uv / mix(1., 1.015 + .055 * z, still) + drift * still;
  vec2 d = abs(px - r.xy - r.zw * .5) - r.zw * .5 + round;
  return vec4(texture(img, uv, -.5).rgb, length(max(d, 0.)) + min(max(d.x, d.y), 0.) - round);
}

vec3 trade() {
  vec2 px = vec2(v.x, 1. - v.y) * res;
  vec2 a = frame(za), b = frame(zb);
  vec2 past = max(abs(b - .5) - .5, 0.);
  // Behind both: the same two renders out of focus. Around a phone's picture it is the light on the hall
  vec3 color = whole > 0. && past.x + past.y > 0.
    ? mix(show(ia, a, 1.), show(ib, b, 1.), fly)
    : mix(textureLod(ia, a, 5.5).rgb, textureLod(ib, b, 5.5).rgb, fly) * .5;
  float round = 10. * dpr;
  vec4 back = card(ia, px, 1. - fly, za, round * min(1., fly * 8.));
  color = mix(color, back.rgb * (1. - .5 * fly), 1. - smoothstep(-.75, .75, back.a));
  vec4 front = card(ib, px, fly, zb, round * min(1., (1. - fly) * 8.));
  color *= 1. - .5 * exp(-max(front.a, 0.) / (34. * dpr)) * (1. - fly);
  return mix(color, front.rgb, 1. - smoothstep(-.75, .75, front.a));
}

void main() {
  if (fly >= 0.) {
    o = vec4(trade(), 1.);
    return;
  }
  float side = way > 0. ? v.x : 1. - v.x;
  // The change crosses the hall instead of happening everywhere at once
  float local = clamp(t * 1.35 - side * .35, 0., 1.);
  vec3 color = vec3(0.);
  if (local < 1.) color += show(ia, frame(za), 1. - smoothstep(0., .56, local));
  if (local > 0.) color += show(ib, frame(zb), smoothstep(.4, 1., local));
  // Settles on ink, not on black
  color = max(color, vec3(.024, .141, .176) * .55 * sin(min(local, 1.) * 3.1416));
  if (cut > 0.) {
    vec2 px = vec2(v.x, 1. - v.y) * res;
    vec2 p = (px - aim) / cut + vec2(59., 89.);
    float d = logo(p) * cut;
    // The sheet has a thickness: it throws a soft shadow on what is behind it
    float shade = smoothstep(-26. * dpr, 4. * dpr, logo(p - vec2(5., 8.) * dpr / cut) * cut);
    color *= 1. - .5 * shade;
    color = mix(color, vec3(.9647, .9804, .9765), smoothstep(-.75, .75, d));
  }
  o = vec4(color, 1.);
}`;

export class Scene {
  readonly state: SceneState = { a: 0, b: 0, mix: 0, way: 1, za: 0, zb: 0, x: 0, y: 0, cut: 0, cutX: 0, cutY: 0, holdX: 0, holdY: 0, view: 1, picY: 0.5, picH: 1, whole: 0, fly: -1, slot: [0, 0, 1, 1] };
  private gl: WebGL2RenderingContext;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private textures = new Map<number, WebGLTexture>();
  private pending = new Map<number, Promise<void>>();
  private closed = false;

  /** Throws when the browser cannot run the scene; callers then show plain images. */
  constructor(private canvas: HTMLCanvasElement, private sources: string[]) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) throw new Error('WebGL2 is not available');
    this.gl = gl;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.bindAttribLocation(program, 0, 'p');
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program) ?? 'Shader failed');
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    for (const name of ['res', 'drift', 't', 'za', 'zb', 'way', 'cut', 'view', 'aim', 'hold', 'dpr', 'pic', 'whole', 'fly', 'slot']) this.uniforms[name] = gl.getUniformLocation(program, name);
    ['ia', 'ib'].forEach((name, unit) => gl.uniform1i(gl.getUniformLocation(program, name), unit));
  }

  has(index: number) {
    return this.textures.has(index);
  }

  /** Decodes off the main thread, waits for `calm`, then uploads. Safe to call repeatedly. */
  load(index: number, calm?: () => Promise<void>): Promise<void> {
    const started = this.pending.get(index);
    if (started) return started;
    const job = decode(this.sources[index]).then(async (image) => {
      await calm?.();
      if (!this.closed) this.textures.set(index, this.upload(image));
      image.close();
    });
    this.pending.set(index, job);
    job.catch(() => this.pending.delete(index));
    return job;
  }

  /** Frees every image outside the list, so thirty projects cost no more memory than a few. */
  keep(indexes: number[]) {
    this.textures.forEach((texture, index) => {
      if (indexes.includes(index)) return;
      this.gl.deleteTexture(texture);
      this.textures.delete(index);
      this.pending.delete(index);
    });
  }

  private upload(source: ImageBitmap) {
    const { gl } = this;
    const texture = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    return texture;
  }

  resize(width: number, height: number) {
    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));
    if (this.canvas.width === w && this.canvas.height === h) return;
    this.canvas.width = w;
    this.canvas.height = h;
    this.gl.viewport(0, 0, w, h);
  }

  draw() {
    const { gl, uniforms: u, state: s } = this;
    const a = this.textures.get(s.a);
    const b = this.textures.get(s.b);
    if (!a) return;
    [a, b ?? a].forEach((texture, unit) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
    });
    gl.uniform2f(u.res, this.canvas.width, this.canvas.height);
    gl.uniform2f(u.drift, s.x * 0.005, s.y * 0.004);
    gl.uniform1f(u.t, b ? s.mix : 0);
    gl.uniform1f(u.way, s.way);
    gl.uniform1f(u.za, s.za);
    gl.uniform1f(u.zb, s.zb);
    // Positions come in page pixels; the canvas may have more or fewer
    const ratio = this.canvas.width / Math.max(1, this.canvas.clientWidth);
    gl.uniform1f(u.cut, s.cut * ratio);
    gl.uniform1f(u.view, s.view);
    gl.uniform1f(u.dpr, ratio);
    gl.uniform1f(u.whole, s.whole);
    gl.uniform1f(u.fly, b ? s.fly : -1);
    gl.uniform4f(u.slot, s.slot[0] * ratio, s.slot[1] * ratio, s.slot[2] * ratio, s.slot[3] * ratio);
    gl.uniform2f(u.pic, s.picY, s.picH);
    gl.uniform2f(u.aim, s.cutX * ratio, s.cutY * ratio);
    gl.uniform2f(u.hold, s.holdX * ratio, s.holdY * ratio);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  dispose() {
    this.closed = true;
    this.textures.forEach((texture) => this.gl.deleteTexture(texture));
    this.textures.clear();
    // Browsers allow few live contexts, so give this one back once its canvas has left the page
    setTimeout(() => {
      if (!this.canvas.isConnected) this.gl.getExtension('WEBGL_lose_context')?.loseContext();
    });
  }
}

async function decode(url: string) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return createImageBitmap(image);
}
