export const W = 1080;
export const H = 1920;
export const TAU = Math.PI * 2;
export const RAD = Math.PI / 180;

export interface SpriteObj {
  c: HTMLCanvasElement;
  ox: number;
  oy: number;
  w: number;
  h: number;
}

export interface DrawSpriteOpts {
  mirror?: boolean;
  rot?: number;
  scale?: number;
  sx?: number;
  sy?: number;
  alpha?: number;
}

export interface PaperOpts {
  fill?: string | CanvasGradient;
  border?: number;
  lw?: number;
  shadow?: boolean;
  line?: string;
  tex?: (g: CanvasRenderingContext2D) => void;
}

export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const eIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eO = (t: number) => 1 - Math.pow(1 - t, 3);
export const eI = (t: number) => t * t * t;
export const bO = (t: number) => {
  const c = 1.70158;
  const d = c + 1;
  return 1 + d * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
export const pul = (t: number, t0: number, d: number) => {
  const p = (t - t0) / d;
  return p <= 0 || p >= 1 ? 0 : Math.sin(Math.PI * p);
};
export const trap = (t: number, a: number, b: number, r: number) =>
  clamp((t - a) / r, 0, 1) * clamp((b - t) / r, 0, 1);

export function rng(seed: number) {
  let s = (seed >>> 0) || 1;
  return function () {
    s = (s + 0x6d2b79f5) >>> 0;
    let z = s;
    z = Math.imul(z ^ (z >>> 15), z | 1);
    z ^= z + Math.imul(z ^ (z >>> 7), z | 61);
    return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
  };
}

export function mk(w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

export function spr(
  w: number,
  h: number,
  ox: number,
  oy: number,
  fn: (g: CanvasRenderingContext2D) => void
): SpriteObj {
  const c = mk(w, h);
  const g = c.getContext('2d')!;
  g.save();
  g.translate(ox, oy);
  fn(g);
  g.restore();
  return { c, ox, oy, w, h };
}

export function ds(
  g: CanvasRenderingContext2D,
  s: SpriteObj,
  x: number,
  y: number,
  o: DrawSpriteOpts = {}
) {
  g.save();
  g.translate(x, y);
  if (o.mirror) g.scale(-1, 1);
  if (o.rot) g.rotate(o.rot * RAD);
  const k = o.scale == null ? 1 : o.scale;
  g.scale(o.sx == null ? k : o.sx, o.sy == null ? k : o.sy);
  if (o.alpha != null) g.globalAlpha *= clamp(o.alpha, 0, 1);
  g.drawImage(s.c, -s.ox, -s.oy);
  g.restore();
}

export function rr(p: Path2D, x: number, y: number, w: number, h: number, r: number) {
  const rad = Math.min(r, w / 2, h / 2);
  p.moveTo(x + rad, y);
  p.arcTo(x + w, y, x + w, y + h, rad);
  p.arcTo(x + w, y + h, x, y + h, rad);
  p.arcTo(x, y + h, x, y, rad);
  p.arcTo(x, y, x + w, y, rad);
  p.closePath();
}

export function ell(x: number, y: number, rx: number, ry: number): Path2D {
  const p = new Path2D();
  p.ellipse(x, y, rx, ry, 0, 0, TAU);
  return p;
}

export function smooth(pts: number[][]): Path2D {
  const p = new Path2D();
  const n = pts.length;
  const mid = (a: number[], b: number[]) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const m0 = mid(pts[n - 1], pts[0]);
  p.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) {
    const nx = pts[(i + 1) % n];
    const m = mid(pts[i], nx);
    p.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]);
  }
  p.closePath();
  return p;
}

export function blob(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  seed: number,
  j: number,
  n: number
): Path2D {
  const r = rng(seed);
  const pts: number[][] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    const k = 1 + (r() * 2 - 1) * j;
    pts.push([cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]);
  }
  return smooth(pts);
}

let _grainTile: HTMLCanvasElement | null = null;
let _grainPat: CanvasPattern | null = null;

export function getGrainTile(): HTMLCanvasElement {
  if (_grainTile) return _grainTile;
  const c = mk(160, 160);
  const g = c.getContext('2d')!;
  const im = g.createImageData(160, 160);
  const r = rng(777);
  for (let i = 0; i < im.data.length; i += 4) {
    const v = 200 + Math.floor(r() * 55);
    im.data[i] = v;
    im.data[i + 1] = v - 14;
    im.data[i + 2] = v - 30;
    im.data[i + 3] = Math.floor(r() * 70);
  }
  g.putImageData(im, 0, 0);
  _grainTile = c;
  return c;
}

export function getGrainPat(): CanvasPattern | null {
  if (_grainPat) return _grainPat;
  const tmp = mk(8, 8).getContext('2d');
  if (!tmp) return null;
  _grainPat = tmp.createPattern(getGrainTile(), 'repeat');
  return _grainPat;
}

export function paper(g: CanvasRenderingContext2D, p: Path2D, o: PaperOpts = {}) {
  g.save();
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const bw = o.border == null ? 14 : o.border;
  const lw = o.lw == null ? 4 : o.lw;
  if (o.shadow !== false) {
    g.shadowColor = 'rgba(96,62,38,.22)';
    g.shadowBlur = 14;
    g.shadowOffsetY = 8;
  }
  if (bw > 0) {
    g.strokeStyle = '#fffdf4';
    g.lineWidth = bw;
    g.stroke(p);
  }
  g.fillStyle = o.fill || '#eee';
  g.fill(p);
  g.shadowColor = 'transparent';
  g.shadowBlur = 0;
  g.shadowOffsetY = 0;
  if (o.tex) {
    g.save();
    g.clip(p);
    o.tex(g);
    g.restore();
  }
  const gp = getGrainPat();
  if (gp) {
    g.save();
    g.clip(p);
    g.globalAlpha *= 0.09;
    g.fillStyle = gp;
    g.fillRect(-900, -1000, 1800, 2000);
    g.restore();
  }
  if (lw > 0) {
    g.strokeStyle = o.line || 'rgba(120,82,56,.55)';
    g.lineWidth = lw;
    g.stroke(p);
  }
  g.restore();
}

export function stitch(
  g: CanvasRenderingContext2D,
  pts: number[][],
  c?: string,
  dash?: number[]
) {
  g.save();
  g.strokeStyle = c || 'rgba(122,84,60,.5)';
  g.lineWidth = 2.8;
  g.setLineDash(dash || [8, 7]);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  g.stroke();
  g.restore();
}

export function stitchRR(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  c?: string
) {
  const p = new Path2D();
  rr(p, x, y, w, h, r);
  g.save();
  g.strokeStyle = c || 'rgba(122,84,60,.45)';
  g.lineWidth = 2.6;
  g.setLineDash([8, 7]);
  g.stroke(p);
  g.restore();
}

export function flake(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  c: string,
  rot?: number,
  lw?: number
) {
  g.save();
  g.translate(x, y);
  g.rotate(rot || 0);
  g.strokeStyle = c;
  g.lineWidth = lw || Math.max(2, r * 0.16);
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    g.save();
    g.rotate((i * TAU) / 6);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -r);
    g.moveTo(0, -r * 0.55);
    g.lineTo(-r * 0.26, -r * 0.8);
    g.moveTo(0, -r * 0.55);
    g.lineTo(r * 0.26, -r * 0.8);
    g.stroke();
    g.restore();
  }
  g.fillStyle = c;
  g.beginPath();
  g.arc(0, 0, Math.max(1.6, r * 0.12), 0, TAU);
  g.fill();
  g.restore();
}

export function spark4(x: number, y: number, r: number): Path2D {
  const p = new Path2D();
  p.moveTo(x, y - r);
  p.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
  p.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
  p.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
  p.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
  p.closePath();
  return p;
}

export function star5(x: number, y: number, r: number, rot?: number): Path2D {
  const p = new Path2D();
  for (let i = 0; i < 10; i++) {
    const a = (rot || 0) - Math.PI / 2 + (i * Math.PI) / 5;
    const r2 = i % 2 === 0 ? r : r * 0.48;
    const px = x + Math.cos(a) * r2;
    const py = y + Math.sin(a) * r2;
    if (i === 0) p.moveTo(px, py);
    else p.lineTo(px, py);
  }
  p.closePath();
  return p;
}

export function heart(cx: number, cy: number, s: number): Path2D {
  const p = new Path2D();
  p.moveTo(cx, cy + 0.62 * s);
  p.bezierCurveTo(cx - 1.05 * s, cy - 0.08 * s, cx - 0.62 * s, cy - 0.85 * s, cx, cy - 0.3 * s);
  p.bezierCurveTo(cx + 0.62 * s, cy - 0.85 * s, cx + 1.05 * s, cy - 0.08 * s, cx, cy + 0.62 * s);
  p.closePath();
  return p;
}

export function bow(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  c: string,
  rot?: number
) {
  g.save();
  g.translate(x, y);
  g.rotate((rot || 0) * RAD);
  const loop = (d: number) => {
    const p = new Path2D();
    p.moveTo(0, 0);
    p.bezierCurveTo(d * s * 1.15, -s * 0.85, d * s * 1.35, s * 0.55, 0, s * 0.18);
    p.closePath();
    return p;
  };
  const tail = (d: number) => {
    const p = new Path2D();
    p.moveTo(d * s * 0.12, s * 0.1);
    p.lineTo(d * s * 0.62, s * 0.95);
    p.lineTo(d * s * 0.28, s * 0.98);
    p.lineTo(d * s * 0.02, s * 0.32);
    p.closePath();
    return p;
  };
  [tail(-1), tail(1), loop(-1), loop(1)].forEach((p) => {
    g.save();
    g.strokeStyle = '#fffdf4';
    g.lineWidth = 9;
    g.lineJoin = 'round';
    g.stroke(p);
    g.fillStyle = c;
    g.fill(p);
    g.strokeStyle = 'rgba(120,60,50,.5)';
    g.lineWidth = 2.6;
    g.stroke(p);
    g.restore();
  });
  const k = ell(0, s * 0.06, s * 0.24, s * 0.22);
  g.fillStyle = c;
  g.fill(k);
  g.strokeStyle = 'rgba(120,60,50,.55)';
  g.lineWidth = 2.4;
  g.stroke(k);
  g.fillStyle = 'rgba(255,255,255,.35)';
  g.beginPath();
  g.arc(-s * 0.08, -s * 0.02, s * 0.08, 0, TAU);
  g.fill();
  g.restore();
}

export function fur(
  g: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  y: number,
  r: number,
  tone?: string
) {
  const n = Math.max(2, Math.round((x1 - x0) / (r * 1.15)));
  g.save();
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    const r2 = r * (0.85 + 0.3 * Math.sin(i * 2.7));
    g.fillStyle = i % 2 === 0 ? '#fffdf6' : tone || '#f3ece0';
    g.beginPath();
    g.arc(x, y + Math.sin(i * 1.9) * r * 0.18, r2, 0, TAU);
    g.fill();
  }
  g.strokeStyle = 'rgba(150,120,90,.28)';
  g.lineWidth = 2.4;
  for (let i = 0; i <= n; i++) {
    const x = x0 + ((x1 - x0) * i) / n;
    g.beginPath();
    g.arc(
      x,
      y + Math.sin(i * 1.9) * r * 0.18,
      r * (0.85 + 0.3 * Math.sin(i * 2.7)),
      0.2,
      Math.PI - 0.2
    );
    g.stroke();
  }
  g.restore();
}

export function laceTrim(
  g: CanvasRenderingContext2D,
  x0: number,
  x1: number,
  y: number,
  r: number,
  color = '#fffdf6'
) {
  const n = Math.max(3, Math.round(Math.abs(x1 - x0) / (r * 1.6)));
  const step = (x1 - x0) / n;
  g.save();
  for (let i = 0; i < n; i++) {
    const cx = x0 + step * (i + 0.5);
    g.fillStyle = color;
    g.beginPath();
    g.arc(cx, y, r, 0, TAU);
    g.fill();
    g.strokeStyle = 'rgba(150,120,90,.35)';
    g.lineWidth = 2;
    g.stroke();
    g.fillStyle = 'rgba(150,120,90,.22)';
    g.beginPath();
    g.arc(cx, y, r * 0.32, 0, TAU);
    g.fill();
  }
  g.restore();
}

export function scallop(
  p: Path2D,
  x0: number,
  x1: number,
  y: number,
  r: number,
  dir: boolean | number
) {
  const n = Math.max(2, Math.round(Math.abs(x1 - x0) / (r * 2)));
  const s = (x1 - x0) / n;
  for (let i = 0; i < n; i++) p.arc(x0 + s * (i + 0.5), y, r, Math.PI, 0, dir === 1 || dir === true);
  return p;
}

export function tab(g: CanvasRenderingContext2D, x: number, y: number, rot: number) {
  g.save();
  g.translate(x, y);
  g.rotate(rot * RAD);
  const p = new Path2D();
  p.moveTo(0, -26);
  p.lineTo(46, -17);
  p.lineTo(46, 17);
  p.lineTo(0, 26);
  p.closePath();
  g.shadowColor = 'rgba(96,62,38,.15)';
  g.shadowBlur = 6;
  g.shadowOffsetY = 4;
  g.fillStyle = '#fffdf4';
  g.fill(p);
  g.shadowColor = 'transparent';
  g.strokeStyle = 'rgba(120,82,56,.4)';
  g.lineWidth = 2.6;
  g.stroke(p);
  g.setLineDash([5, 5]);
  g.beginPath();
  g.moveTo(6, -22);
  g.lineTo(6, 22);
  g.stroke();
  g.restore();
}

export function shade(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c1: string,
  c2?: string
) {
  if (!c2) return;
  const gr = g.createLinearGradient(x, y, x + w * 0.4, y + h);
  gr.addColorStop(0, c1);
  gr.addColorStop(1, c2);
  g.save();
  g.globalAlpha *= 0.6;
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  g.restore();
}

export function thumbOf(s: SpriteObj, size: number): HTMLCanvasElement {
  const c = mk(size, size);
  const g = c.getContext('2d')!;
  const sc = Math.min((size - 8) / s.w, (size - 8) / s.h);
  g.save();
  g.translate(size / 2, size / 2);
  g.scale(sc, sc);
  g.drawImage(s.c, -s.ox, -s.oy);
  g.restore();
  return c;
}
