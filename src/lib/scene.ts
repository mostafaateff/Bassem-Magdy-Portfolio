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
}

const VERTEX = `#version 300 es
in vec2 p; out vec2 v;
void main() { v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v; out vec4 o;
uniform sampler2D ia, ib;
uniform vec2 res, drift;
uniform float t, za, zb, way;
const vec3 LUMA = vec3(.3, .59, .11);

vec2 frame(float z) {
  float ratio = res.x / res.y / (16. / 9.);
  vec2 uv = vec2(v.x, 1. - v.y) - .5;
  uv *= ratio > 1. ? vec2(1., 1. / ratio) : vec2(ratio, 1.);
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

void main() {
  float side = way > 0. ? v.x : 1. - v.x;
  // The change crosses the hall instead of happening everywhere at once
  float local = clamp(t * 1.35 - side * .35, 0., 1.);
  vec3 color = vec3(0.);
  if (local < 1.) color += lit(ia, frame(za), 1. - smoothstep(0., .56, local));
  if (local > 0.) color += lit(ib, frame(zb), smoothstep(.4, 1., local));
  // Settles on ink, not on black
  color = max(color, vec3(.075, .098, .149) * .55 * sin(min(local, 1.) * 3.1416));
  o = vec4(color, 1.);
}`;

export class Scene {
  readonly state: SceneState = { a: 0, b: 0, mix: 0, way: 1, za: 0, zb: 0, x: 0, y: 0 };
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
    for (const name of ['res', 'drift', 't', 'za', 'zb', 'way']) this.uniforms[name] = gl.getUniformLocation(program, name);
    ['ia', 'ib'].forEach((name, unit) => gl.uniform1i(gl.getUniformLocation(program, name), unit));
  }

  has(index: number) {
    return this.textures.has(index);
  }

  /** Decodes off the main thread, then uploads. Safe to call repeatedly. */
  load(index: number): Promise<void> {
    const started = this.pending.get(index);
    if (started) return started;
    const job = decode(this.sources[index]).then((image) => {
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
