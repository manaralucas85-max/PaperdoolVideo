import { rng, shade, spark4, star5, TAU } from './canvasUtils';
import type { TextureKind } from '../types/paperDoll';

export interface TexStyleOpts {
  base: string;
  dark: string;
  patternColor?: string;
  accentColor?: string;
  tk?: string;
  seed?: number;
  scale?: number;
}

export function knit(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string, sc = 1) {
  g.save();
  g.strokeStyle = c;
  g.lineWidth = 3;
  g.lineCap = 'round';
  g.globalAlpha *= 0.52;
  const s = 17 * sc;
  for (let yy = y; yy < y + h; yy += s) {
    const o = (Math.floor((yy - y) / s) % 2) * (s / 2);
    for (let xx = x + o; xx < x + w; xx += s) {
      g.beginPath();
      g.moveTo(xx, yy);
      g.lineTo(xx + s / 2, yy + s * 0.62);
      g.lineTo(xx + s, yy);
      g.stroke();
    }
  }
  g.restore();
}

export function cableKnit(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  dark: string,
  light: string,
  sc = 1
) {
  knit(g, x, y, w, h, dark, sc);
  g.save();
  const colW = 46 * sc;
  const stepY = 26 * sc;
  for (let cx = x + colW * 0.5; cx < x + w; cx += colW) {
    g.lineCap = 'round';
    for (let yy = y; yy < y + h; yy += stepY) {
      g.strokeStyle = dark;
      g.lineWidth = 8 * sc;
      g.globalAlpha = 0.35;
      g.beginPath();
      g.moveTo(cx - 10 * sc, yy);
      g.bezierCurveTo(cx + 12 * sc, yy + stepY * 0.35, cx - 12 * sc, yy + stepY * 0.65, cx + 10 * sc, yy + stepY);
      g.stroke();

      g.strokeStyle = light;
      g.lineWidth = 4 * sc;
      g.globalAlpha = 0.32;
      g.beginPath();
      g.moveTo(cx + 10 * sc, yy);
      g.bezierCurveTo(cx - 12 * sc, yy + stepY * 0.35, cx + 12 * sc, yy + stepY * 0.65, cx - 10 * sc, yy + stepY);
      g.stroke();
    }
  }
  g.restore();
}

export function rib(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) {
  g.save();
  g.strokeStyle = c;
  g.globalAlpha *= 0.55;
  g.lineWidth = 3;
  g.lineCap = 'round';
  for (let xx = x + 5; xx < x + w; xx += 10) {
    g.beginPath();
    g.moveTo(xx, y + 3);
    g.lineTo(xx, y + h - 3);
    g.stroke();
  }
  g.restore();
}

export function quilt(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string, sc = 1) {
  g.save();
  g.strokeStyle = c;
  g.lineWidth = 2.6;
  g.globalAlpha *= 0.6;
  const s = 44 * sc;
  for (let d = -h; d < w + h; d += s) {
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d + h, y + h);
    g.stroke();
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d - h, y + h);
    g.stroke();
  }
  g.restore();
}

export function plaid(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base = '#c94f4f',
  stripe1 = '#3f7d5c',
  stripe2 = '#2c2622',
  line = '#f4e3c2',
  sc = 1
) {
  g.save();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  g.globalAlpha *= 0.85;
  g.fillStyle = stripe1;
  const s = 62 * sc;
  for (let xx = x + 14 * sc; xx < x + w; xx += s) g.fillRect(xx, y, 24 * sc, h);
  for (let yy = y + 16 * sc; yy < y + h; yy += s) g.fillRect(x, yy, w, 24 * sc);
  g.globalAlpha *= 0.8;
  g.fillStyle = stripe2;
  for (let xx = x + 44 * sc; xx < x + w; xx += s) g.fillRect(xx, y, 6 * sc, h);
  for (let yy = y + 46 * sc; yy < y + h; yy += s) g.fillRect(x, yy, w, 6 * sc);
  g.fillStyle = line;
  for (let xx = x + 2 * sc; xx < x + w; xx += s) g.fillRect(xx, y, 4 * sc, h);
  for (let yy = y + 4 * sc; yy < y + h; yy += s) g.fillRect(x, yy, w, 4 * sc);
  g.restore();
}

export function gingham(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  check: string,
  sc = 1
) {
  g.save();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  const s = 24 * sc;
  g.fillStyle = check;
  g.globalAlpha = 0.4;
  for (let xx = x; xx < x + w; xx += s * 2) g.fillRect(xx, y, s, h);
  for (let yy = y; yy < y + h; yy += s * 2) g.fillRect(x, yy, w, s);
  g.restore();
}

export function houndstooth(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c1: string,
  c2: string,
  sc = 1
) {
  g.save();
  g.fillStyle = c1;
  g.fillRect(x, y, w, h);
  g.fillStyle = c2;
  const s = 26 * sc;
  for (let yy = y; yy < y + h; yy += s) {
    for (let xx = x; xx < x + w; xx += s) {
      g.fillRect(xx, yy, s * 0.5, s * 0.5);
      g.beginPath();
      g.moveTo(xx + s * 0.5, yy);
      g.lineTo(xx + s, yy);
      g.lineTo(xx + s * 0.5, yy + s * 0.5);
      g.closePath();
      g.fill();
      g.beginPath();
      g.moveTo(xx, yy + s * 0.5);
      g.lineTo(xx + s * 0.5, yy + s * 0.5);
      g.lineTo(xx, yy + s);
      g.closePath();
      g.fill();
    }
  }
  g.restore();
}

export function denim(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base = '#5d7aa8',
  dark = '#32486e'
) {
  g.save();
  g.fillStyle = base;
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(230,240,252,.25)';
  g.lineWidth = 2;
  for (let d = -h; d < w + h; d += 13) {
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d + h, y + h);
    g.stroke();
  }
  const gr = g.createLinearGradient(0, y, 0, y + h);
  gr.addColorStop(0, 'rgba(255,255,255,.2)');
  gr.addColorStop(1, dark);
  g.globalAlpha = 0.45;
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  g.restore();
}

export function velvet(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string
) {
  g.save();
  const gr = g.createRadialGradient(x + w * 0.35, y + h * 0.3, w * 0.08, x + w * 0.5, y + h * 0.5, Math.max(w, h) * 0.75);
  gr.addColorStop(0, 'rgba(255,255,255,.26)');
  gr.addColorStop(0.5, base);
  gr.addColorStop(1, dark);
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  g.strokeStyle = 'rgba(255,255,255,.16)';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(x + w * 0.2, y);
  g.quadraticCurveTo(x + w * 0.38, y + h * 0.5, x + w * 0.18, y + h);
  g.stroke();
  g.restore();
}

export function satin(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string
) {
  g.save();
  const gr = g.createLinearGradient(x, y, x + w, y + h * 0.7);
  gr.addColorStop(0, dark);
  gr.addColorStop(0.32, base);
  gr.addColorStop(0.48, 'rgba(255,255,255,.65)');
  gr.addColorStop(0.65, base);
  gr.addColorStop(1, dark);
  g.globalAlpha = 0.85;
  g.fillStyle = gr;
  g.fillRect(x, y, w, h);
  g.restore();
}

export function corduroy(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const step = 11 * sc;
  for (let xx = x; xx < x + w; xx += step) {
    g.strokeStyle = dark;
    g.globalAlpha = 0.45;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(xx, y);
    g.lineTo(xx, y + h);
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,.2)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(xx + 3, y);
    g.lineTo(xx + 3, y + h);
    g.stroke();
  }
  g.restore();
}

export function lacePattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c: string,
  sc = 1
) {
  g.save();
  const s = 34 * sc;
  g.strokeStyle = c;
  g.fillStyle = c;
  for (let yy = y + s * 0.5; yy < y + h; yy += s) {
    const off = (Math.floor((yy - y) / s) % 2) * (s * 0.5);
    for (let xx = x + off; xx < x + w; xx += s) {
      g.globalAlpha = 0.42;
      g.lineWidth = 2.2;
      g.beginPath();
      g.arc(xx, yy, s * 0.34, 0, TAU);
      g.stroke();
      g.globalAlpha = 0.65;
      g.beginPath();
      g.arc(xx, yy, s * 0.1, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

export function stripes(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c1: string,
  c2: string,
  s: number
) {
  g.save();
  g.fillStyle = c1;
  g.fillRect(x, y, w, h);
  g.fillStyle = c2;
  for (let yy = y; yy < y + h; yy += s * 2) g.fillRect(x, yy, w, s);
  g.restore();
}

export function fair(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  c1: string,
  c2: string,
  c3: string
) {
  g.save();
  g.fillStyle = c1;
  g.fillRect(x, y, w, h);
  g.fillStyle = c2;
  for (let i = x; i < x + w; i += 24) {
    g.beginPath();
    g.moveTo(i, y + h * 0.5);
    g.lineTo(i + 12, y + 4);
    g.lineTo(i + 24, y + h * 0.5);
    g.lineTo(i + 12, y + h - 4);
    g.closePath();
    g.fill();
  }
  g.fillStyle = c3;
  for (let i = x + 12; i < x + w; i += 24) {
    g.beginPath();
    g.arc(i, y + h * 0.5, 3, 0, TAU);
    g.fill();
  }
  g.restore();
}

export function floral(g: CanvasRenderingContext2D, x: number, y: number, s: number, pet: string, cen: string) {
  g.save();
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5 - Math.PI / 2;
    g.fillStyle = pet;
    g.beginPath();
    g.arc(x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.42, 0, TAU);
    g.fill();
  }
  g.fillStyle = cen;
  g.beginPath();
  g.arc(x, y, s * 0.34, 0, TAU);
  g.fill();
  g.restore();
}

export function sprigs(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  seed: number,
  n: number,
  pet: string,
  cen: string,
  sc = 1
) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    floral(g, x + r() * w, y + r() * h, (7 + r() * 5) * sc, pet, cen);
    g.strokeStyle = 'rgba(80,120,80,.5)';
    g.lineWidth = 2;
    const lx = x + r() * w;
    const ly = y + r() * h;
    g.beginPath();
    g.moveTo(lx, ly);
    g.quadraticCurveTo(lx + 6, ly - 8, lx + 12, ly - 10);
    g.stroke();
  }
}

export function reindeer(g: CanvasRenderingContext2D, x: number, y: number, s: number, c: string) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = c;
  const p = new Path2D();
  p.moveTo(-14, 0);
  p.lineTo(10, 0);
  p.lineTo(12, -8);
  p.lineTo(16, -14);
  p.lineTo(22, -16);
  p.lineTo(24, -12);
  p.lineTo(18, -8);
  p.lineTo(16, 2);
  p.lineTo(14, 12);
  p.lineTo(10, 12);
  p.lineTo(10, 4);
  p.lineTo(-8, 4);
  p.lineTo(-8, 12);
  p.lineTo(-12, 12);
  p.lineTo(-12, 0);
  p.closePath();
  g.fill(p);
  g.strokeStyle = c;
  g.lineWidth = 2.4;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(20, -16);
  g.lineTo(18, -27);
  g.moveTo(18, -24);
  g.lineTo(25, -29);
  g.moveTo(18, -22);
  g.lineTo(11, -28);
  g.moveTo(-14, 1);
  g.lineTo(-19, -4);
  g.stroke();
  g.restore();
}

export function sequin(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const stepX = 20 * sc;
  const stepY = 17 * sc;
  const r = 10 * sc;
  for (let row = 0, yy = y; yy < y + h + stepY; row++, yy += stepY) {
    const off = (row % 2) * (stepX * 0.5);
    for (let col = 0, xx = x + off; xx < x + w + stepX; col++, xx += stepX) {
      const shimmer = (row * 7 + col * 11) % 5 === 0;
      g.fillStyle = shimmer ? accent : (row + col) % 2 === 0 ? base : dark;
      g.globalAlpha = shimmer ? 0.92 : 0.72;
      g.beginPath();
      g.arc(xx, yy, r, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,.45)';
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(xx - r * 0.2, yy - r * 0.2, r * 0.52, Math.PI * 1.1, Math.PI * 1.65);
      g.stroke();
    }
  }
  const rnd = rng(42);
  g.fillStyle = pat;
  g.globalAlpha = 0.85;
  for (let i = 0; i < 16; i++) {
    g.fill(spark4(x + rnd() * w, y + rnd() * h, (4 + rnd() * 5) * sc));
  }
  g.restore();
}

export function tropical(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 19,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);
  for (let i = 0; i < 10; i++) {
    const lx = x + r() * w;
    const ly = y + r() * h;
    const rot = r() * TAU;
    const s = (16 + r() * 14) * sc;
    g.save();
    g.translate(lx, ly);
    g.rotate(rot);
    g.fillStyle = i % 2 === 0 ? accent : dark;
    g.globalAlpha = 0.48;
    for (let f = -2; f <= 2; f++) {
      g.beginPath();
      g.ellipse(f * s * 0.26, 0, s * 0.28, s * 0.9, f * 0.35, 0, TAU);
      g.fill();
    }
    g.restore();
  }
  for (let i = 0; i < 7; i++) {
    floral(g, x + r() * w, y + r() * h, (11 + r() * 6) * sc, pat, accent);
  }
  g.restore();
}

export function tullePattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  pat: string,
  seed = 11,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  g.strokeStyle = pat;
  g.globalAlpha = 0.26;
  g.lineWidth = 1.6;
  const step = 18 * sc;
  for (let d = -h; d < w + h; d += step) {
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d + h * 0.65, y + h);
    g.stroke();
    g.beginPath();
    g.moveTo(x + d, y);
    g.lineTo(x + d - h * 0.65, y + h);
    g.stroke();
  }
  const r = rng(seed);
  g.fillStyle = pat;
  g.globalAlpha = 0.8;
  for (let i = 0; i < 28; i++) {
    g.beginPath();
    g.arc(x + r() * w, y + r() * h, (1.8 + r() * 2.2) * sc, 0, TAU);
    g.fill();
  }
  g.restore();
}

export function waterproof(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  pat: string,
  seed = 7,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const gl = g.createLinearGradient(x, y, x + w, y + h);
  gl.addColorStop(0, 'rgba(255,255,255,.32)');
  gl.addColorStop(0.45, 'rgba(255,255,255,0)');
  gl.addColorStop(0.7, 'rgba(255,255,255,.18)');
  gl.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gl;
  g.fillRect(x, y, w, h);

  const r = rng(seed);
  g.fillStyle = pat;
  g.globalAlpha = 0.55;
  for (let i = 0; i < 22; i++) {
    const dx = x + r() * w;
    const dy = y + r() * h;
    const ds = (4.5 + r() * 3.5) * sc;
    g.beginPath();
    g.moveTo(dx, dy - ds * 1.4);
    g.quadraticCurveTo(dx + ds, dy, dx, dy + ds);
    g.quadraticCurveTo(dx - ds, dy, dx, dy - ds * 1.4);
    g.fill();
  }
  g.restore();
}

export function oilStrokeOverlay(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lightCol: string,
  darkCol: string,
  seed = 17,
  sc = 1,
  count = 42
) {
  g.save();
  const r = rng(seed);
  // Subtle canvas linen weave
  g.strokeStyle = 'rgba(255,248,235,.09)';
  g.lineWidth = 1.4;
  const weaveStep = 14 * sc;
  for (let xx = x; xx < x + w; xx += weaveStep) {
    g.beginPath();
    g.moveTo(xx, y);
    g.lineTo(xx, y + h);
    g.stroke();
  }
  for (let yy = y; yy < y + h; yy += weaveStep) {
    g.beginPath();
    g.moveTo(x, yy);
    g.lineTo(x + w, yy);
    g.stroke();
  }

  // Impasto brushstrokes
  for (let i = 0; i < count; i++) {
    const sx = x + r() * w;
    const sy = y + r() * h;
    const len = (18 + r() * 26) * sc;
    const thk = (6 + r() * 7) * sc;
    const ang = -0.55 + (r() - 0.5) * 0.65;
    const isLight = i % 2 === 0;
    g.save();
    g.translate(sx, sy);
    g.rotate(ang);
    // Thin dark paint ridge beneath stroke
    g.fillStyle = darkCol;
    g.globalAlpha = 0.22;
    g.beginPath();
    g.ellipse(1.5 * sc, 2 * sc, len * 0.52, thk * 0.52, 0, 0, TAU);
    g.fill();
    // Main oil brushstroke
    g.fillStyle = isLight ? lightCol : darkCol;
    g.globalAlpha = isLight ? 0.26 : 0.18;
    g.beginPath();
    g.ellipse(0, 0, len * 0.5, thk * 0.48, 0, 0, TAU);
    g.fill();
    // Bristle highlight streak
    if (isLight) {
      g.strokeStyle = 'rgba(255,252,240,.34)';
      g.lineWidth = 1.6 * sc;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-len * 0.34, -thk * 0.18);
      g.quadraticCurveTo(0, -thk * 0.3, len * 0.34, -thk * 0.12);
      g.stroke();
    }
    g.restore();
  }
  g.restore();
}

export function oilPaint(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 33,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);
  // Subtle canvas cross-weave
  g.strokeStyle = 'rgba(255,250,240,.08)';
  g.lineWidth = 1.5;
  const grid = 12 * sc;
  for (let xx = x; xx < x + w; xx += grid) {
    g.beginPath();
    g.moveTo(xx, y);
    g.lineTo(xx, y + h);
    g.stroke();
  }
  for (let yy = y; yy < y + h; yy += grid) {
    g.beginPath();
    g.moveTo(x, yy);
    g.lineTo(x + w, yy);
    g.stroke();
  }

  // Dense layered painterly brushstrokes (impasto)
  const palette = [dark, base, accent, pat, base, dark];
  const areaCount = Math.max(48, Math.min(130, Math.round((w * h) / (1800 * sc * sc))));
  for (let i = 0; i < areaCount; i++) {
    const sx = x + r() * w;
    const sy = y + r() * h;
    const len = (20 + r() * 34) * sc;
    const thk = (7 + r() * 9) * sc;
    const ang = -0.45 + Math.sin((sx + sy) * 0.015) * 0.45 + (r() - 0.5) * 0.4;
    const col = palette[i % palette.length];

    g.save();
    g.translate(sx, sy);
    g.rotate(ang);

    // Shadow ridge under impasto dab
    g.fillStyle = 'rgba(42,24,14,.22)';
    g.beginPath();
    g.ellipse(1.5, 2.2, len * 0.52, thk * 0.54, 0, 0, TAU);
    g.fill();

    // Oil paint dab
    g.globalAlpha = i % 4 === 2 ? 0.85 : 0.72;
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(0, 0, len * 0.5, thk * 0.5, 0, 0, TAU);
    g.fill();

    // Fine bristle striations + specular ridge
    g.globalAlpha = 0.42;
    g.strokeStyle = i % 3 === 0 ? 'rgba(255,252,240,.7)' : dark;
    g.lineWidth = 1.6 * sc;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(-len * 0.36, -thk * 0.16);
    g.quadraticCurveTo(0, -thk * 0.34, len * 0.36, -thk * 0.1);
    g.stroke();
    g.restore();
  }
  g.restore();
}

export function oilFloral(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 55,
  sc = 1
) {
  oilPaint(g, x, y, w, h, base, dark, accent, pat, seed, sc);
  g.save();
  const r = rng(seed + 101);
  const nBlossoms = Math.max(8, Math.min(22, Math.round((w * h) / (6500 * sc * sc))));
  for (let i = 0; i < nBlossoms; i++) {
    const fx = x + r() * w;
    const fy = y + r() * h;
    const fs = (10 + r() * 8) * sc;
    const petalCol = i % 2 === 0 ? pat : accent;

    // Painterly leaf strokes behind flower
    g.fillStyle = dark;
    g.globalAlpha = 0.8;
    for (let lf = -1; lf <= 1; lf += 2) {
      g.save();
      g.translate(fx + lf * fs * 0.7, fy + fs * 0.5);
      g.rotate(lf * 0.6);
      g.beginPath();
      g.ellipse(0, 0, fs * 0.72, fs * 0.28, 0, 0, TAU);
      g.fill();
      g.restore();
    }

    // Thick dabbed oil petals
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * TAU + r() * 0.25;
      g.save();
      g.translate(fx + Math.cos(a) * fs * 0.6, fy + Math.sin(a) * fs * 0.6);
      g.rotate(a);
      g.globalAlpha = 0.92;
      g.fillStyle = petalCol;
      g.beginPath();
      g.ellipse(0, 0, fs * 0.56, fs * 0.36, 0, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(255,252,240,.5)';
      g.lineWidth = 1.4;
      g.stroke();
      g.restore();
    }

    // Impasto blossom center
    g.globalAlpha = 0.95;
    g.fillStyle = i % 2 === 0 ? accent : '#ffe066';
    g.beginPath();
    g.arc(fx, fy, fs * 0.34, 0, TAU);
    g.fill();
  }
  g.restore();
}

export function magicStarsPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 71,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);
  // Subtle arcane geometric diamond grid
  g.strokeStyle = 'rgba(255, 224, 130, 0.16)';
  g.lineWidth = 1.6 * sc;
  const step = 34 * sc;
  for (let gx = x - h; gx < x + w + h; gx += step) {
    g.beginPath();
    g.moveTo(gx, y);
    g.lineTo(gx + h * 0.5, y + h);
    g.moveTo(gx + h * 0.5, y);
    g.lineTo(gx, y + h);
    g.stroke();
  }
  const n = Math.max(10, Math.min(26, Math.round((w * h) / (5800 * sc * sc))));
  for (let i = 0; i < n; i++) {
    const px = x + 12 + r() * Math.max(16, w - 24);
    const py = y + 12 + r() * Math.max(16, h - 24);
    const sz = (6 + r() * 6) * sc;
    if (i % 3 === 0) {
      g.fillStyle = accent || '#f5c242';
      g.globalAlpha = 0.85;
      g.fill(star5(px, py, sz, r() * 0.8));
    } else if (i % 3 === 1) {
      g.fillStyle = pat || '#fff3c4';
      g.globalAlpha = 0.78;
      g.fill(spark4(px, py, sz * 0.9));
    } else {
      // Crescent moon
      g.fillStyle = accent || '#f5c242';
      g.globalAlpha = 0.75;
      g.beginPath();
      g.arc(px, py, sz * 0.7, 0, TAU);
      g.fill();
      g.fillStyle = base;
      g.beginPath();
      g.arc(px + sz * 0.28, py - sz * 0.16, sz * 0.58, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

export function mermaidScalesPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const rad = 14 * sc;
  const rows = Math.ceil(h / (rad * 0.85)) + 2;
  const cols = Math.ceil(w / (rad * 1.85)) + 2;
  for (let row = 0; row < rows; row++) {
    const yy = y + row * rad * 0.85;
    const off = row % 2 === 0 ? 0 : rad * 0.92;
    for (let col = -1; col < cols; col++) {
      const xx = x + off + col * rad * 1.85;
      g.fillStyle = (row + col) % 3 === 0 ? accent : (row + col) % 2 === 0 ? base : dark;
      g.globalAlpha = 0.34;
      g.beginPath();
      g.arc(xx, yy, rad, 0, Math.PI, false);
      g.closePath();
      g.fill();
      g.globalAlpha = 0.55;
      g.strokeStyle = pat || 'rgba(255,255,255,.72)';
      g.lineWidth = 1.8 * sc;
      g.beginPath();
      g.arc(xx, yy, rad, 0.08 * Math.PI, 0.92 * Math.PI, false);
      g.stroke();
    }
  }
  g.restore();
}

export function galaxyPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 88,
  sc = 1
) {
  shade(g, x, y, w, h, dark, base);
  g.save();
  const r = rng(seed);
  // Soft cosmic nebula blooms
  for (let k = 0; k < 4; k++) {
    const nx = x + r() * w;
    const ny = y + r() * h;
    const nr = (40 + r() * 55) * sc;
    const ng = g.createRadialGradient(nx, ny, 4, nx, ny, nr);
    ng.addColorStop(0, k % 2 === 0 ? accent : pat);
    ng.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalAlpha = 0.28;
    g.fillStyle = ng;
    g.beginPath();
    g.arc(nx, ny, nr, 0, TAU);
    g.fill();
  }
  // Tiny stardust & sparkles
  const dust = Math.max(24, Math.min(60, Math.round((w * h) / (2600 * sc * sc))));
  for (let i = 0; i < dust; i++) {
    const px = x + r() * w;
    const py = y + r() * h;
    g.globalAlpha = 0.45 + r() * 0.5;
    g.fillStyle = i % 4 === 0 ? accent : '#ffffff';
    if (i % 7 === 0) {
      g.fill(spark4(px, py, (4 + r() * 5) * sc));
    } else {
      g.beginPath();
      g.arc(px, py, (1.2 + r() * 2) * sc, 0, TAU);
      g.fill();
    }
  }
  // One cute ringed mini-planet accent
  const plX = x + w * 0.52;
  const plY = y + h * 0.48;
  g.globalAlpha = 0.72;
  g.fillStyle = accent || '#ff8fd8';
  g.beginPath();
  g.arc(plX, plY, 10 * sc, 0, TAU);
  g.fill();
  g.strokeStyle = pat || '#fff5c0';
  g.lineWidth = 2.4 * sc;
  g.beginPath();
  g.ellipse(plX, plY, 19 * sc, 5.5 * sc, -0.3, 0, TAU);
  g.stroke();
  g.restore();
}

export function patchworkPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 93,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const sq = 34 * sc;
  const r = rng(seed);
  const cols = ['#d9484f', '#eda73f', '#3e7d5a', '#4d8ab3', accent, base];
  let idx = 0;
  for (let yy = y; yy < y + h; yy += sq) {
    for (let xx = x; xx < x + w; xx += sq) {
      idx++;
      if (idx % 3 === 0 || r() > 0.58) {
        g.fillStyle = cols[(idx + Math.floor(r() * 4)) % cols.length];
        g.globalAlpha = 0.72;
        g.fillRect(xx + 2, yy + 2, sq - 4, sq - 4);
        g.strokeStyle = pat || '#fffdf6';
        g.lineWidth = 1.8 * sc;
        g.setLineDash([4 * sc, 4 * sc]);
        g.strokeRect(xx + 3, yy + 3, sq - 6, sq - 6);
        g.setLineDash([]);
      }
    }
  }
  g.restore();
}

export function gearsPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 104,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);
  const drawGear = (gx: number, gy: number, rad: number, teeth: number, col: string) => {
    g.save();
    g.translate(gx, gy);
    g.rotate(r() * TAU);
    g.strokeStyle = col;
    g.fillStyle = col;
    g.globalAlpha = 0.48;
    for (let t = 0; t < teeth; t++) {
      const a = (t / teeth) * TAU;
      g.save();
      g.rotate(a);
      g.fillRect(-2.5 * sc, -rad - 4 * sc, 5 * sc, 6 * sc);
      g.restore();
    }
    g.lineWidth = 4 * sc;
    g.beginPath();
    g.arc(0, 0, rad * 0.76, 0, TAU);
    g.stroke();
    g.lineWidth = 2 * sc;
    g.beginPath();
    g.arc(0, 0, rad * 0.28, 0, TAU);
    g.stroke();
    for (let sp = 0; sp < 4; sp++) {
      const a = (sp / 4) * TAU;
      g.beginPath();
      g.moveTo(0, 0);
      g.lineTo(Math.cos(a) * rad * 0.74, Math.sin(a) * rad * 0.74);
      g.stroke();
    }
    g.restore();
  };
  const count = Math.max(6, Math.min(16, Math.round((w * h) / (7500 * sc * sc))));
  for (let i = 0; i < count; i++) {
    drawGear(
      x + 14 + r() * Math.max(20, w - 28),
      y + 14 + r() * Math.max(20, h - 28),
      (11 + r() * 10) * sc,
      8 + (i % 4),
      i % 2 === 0 ? accent || '#d49a42' : pat || '#f5d78e'
    );
  }
  g.restore();
}

export function cyberNeonPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 207,
  sc = 1
) {
  shade(g, x, y, w, h, dark, base);
  g.save();
  const step = 28 * sc;
  // Perspective tech grid
  g.strokeStyle = accent || '#00f5ff';
  g.globalAlpha = 0.24;
  g.lineWidth = 1.6 * sc;
  for (let xx = x; xx <= x + w; xx += step) {
    g.beginPath();
    g.moveTo(xx, y);
    g.lineTo(xx, y + h);
    g.stroke();
  }
  for (let yy = y; yy <= y + h; yy += step) {
    g.beginPath();
    g.moveTo(x, yy);
    g.lineTo(x + w, yy);
    g.stroke();
  }
  // Glowing circuit traces & nodes
  const r = rng(seed);
  for (let i = 0; i < 8; i++) {
    const cx = x + 16 + r() * Math.max(20, w - 32);
    const cy = y + 16 + r() * Math.max(20, h - 32);
    const len = (22 + r() * 34) * sc;
    g.strokeStyle = i % 2 === 0 ? accent || '#00f5ff' : pat || '#ff38b8';
    g.fillStyle = g.strokeStyle;
    g.globalAlpha = 0.78;
    g.lineWidth = 2.4 * sc;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + len * 0.5, cy);
    g.lineTo(cx + len * 0.75, cy + (i % 2 === 0 ? 12 : -12) * sc);
    g.lineTo(cx + len, cy + (i % 2 === 0 ? 12 : -12) * sc);
    g.stroke();
    g.beginPath();
    g.arc(cx, cy, 3 * sc, 0, TAU);
    g.fill();
  }
  g.restore();
}

export function halloweenPattern(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  base: string,
  dark: string,
  accent: string,
  pat: string,
  seed = 66,
  sc = 1
) {
  shade(g, x, y, w, h, base, dark);
  g.save();
  const r = rng(seed);

  // Delicate spiderweb corners & diagonal filaments
  g.strokeStyle = 'rgba(255, 240, 220, 0.24)';
  g.lineWidth = 1.6 * sc;
  const webCorners = [
    [x + 6, y + 8],
    [x + w - 6, y + h * 0.35],
    [x + w * 0.25, y + h - 8],
  ];
  webCorners.forEach(([wx, wy]) => {
    for (let ring = 1; ring <= 4; ring++) {
      g.beginPath();
      g.arc(wx, wy, ring * 22 * sc, 0, TAU);
      g.stroke();
    }
    for (let sp = 0; sp < 8; sp++) {
      const a = (sp / 8) * TAU;
      g.beginPath();
      g.moveTo(wx, wy);
      g.lineTo(wx + Math.cos(a) * 88 * sc, wy + Math.sin(a) * 88 * sc);
      g.stroke();
    }
  });

  // Glowing golden stars, crescent moons & cute bats
  const count = Math.max(8, Math.min(20, Math.round((w * h) / (7500 * sc * sc))));
  for (let i = 0; i < count; i++) {
    const px = x + 16 + r() * Math.max(20, w - 32);
    const py = y + 16 + r() * Math.max(20, h - 32);
    const sz = (7 + r() * 5) * sc;
    if (i % 3 === 0) {
      // Tiny cute bat silhouette
      g.save();
      g.translate(px, py);
      g.rotate((r() - 0.5) * 0.45);
      g.fillStyle = i % 2 === 0 ? dark : '#1b1126';
      g.globalAlpha = 0.72;
      g.beginPath();
      g.moveTo(0, -sz * 0.35);
      g.quadraticCurveTo(sz * 0.7, -sz * 0.9, sz * 1.35, -sz * 0.15);
      g.quadraticCurveTo(sz * 0.75, sz * 0.25, sz * 0.32, sz * 0.35);
      g.lineTo(0, sz * 0.5);
      g.lineTo(-sz * 0.32, sz * 0.35);
      g.quadraticCurveTo(-sz * 0.75, sz * 0.25, -sz * 1.35, -sz * 0.15);
      g.quadraticCurveTo(-sz * 0.7, -sz * 0.9, 0, -sz * 0.35);
      g.closePath();
      g.fill();
      g.restore();
    } else if (i % 3 === 1) {
      g.fillStyle = accent || '#f58c28';
      g.globalAlpha = 0.82;
      g.fill(spark4(px, py, sz * 0.85));
    } else {
      // Crescent moon or glowing dot
      g.fillStyle = pat || '#ffe082';
      g.globalAlpha = 0.75;
      g.beginPath();
      g.arc(px, py, sz * 0.52, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

export function applyTexture(
  g: CanvasRenderingContext2D,
  kind: TextureKind | string,
  x: number,
  y: number,
  w: number,
  h: number,
  d: TexStyleOpts
) {
  const sc = d.scale || 1;
  const pat = d.patternColor || 'rgba(255,250,240,.8)';
  if (kind === 'knit') knit(g, x, y, w, h, d.tk || d.dark, sc);
  else if (kind === 'cable') cableKnit(g, x, y, w, h, d.dark, pat, sc);
  else if (kind === 'velvet') velvet(g, x, y, w, h, d.base, d.dark);
  else if (kind === 'corduroy') corduroy(g, x, y, w, h, d.base, d.dark, sc);
  else if (kind === 'satin') satin(g, x, y, w, h, d.base, d.dark);
  else if (kind === 'lace') {
    shade(g, x, y, w, h, d.base, d.dark);
    lacePattern(g, x, y, w, h, pat, sc);
  } else if (kind === 'quilt') {
    quilt(g, x, y, w, h, pat, sc);
    shade(g, x, y, w, h, d.base, d.dark);
  } else if (kind === 'plaid') {
    plaid(g, x, y, w, h, d.base, d.accentColor || '#3f7d5c', d.dark, pat, sc);
  } else if (kind === 'gingham') {
    gingham(g, x, y, w, h, d.base, pat, sc);
  } else if (kind === 'houndstooth') {
    houndstooth(g, x, y, w, h, d.base, pat, sc);
  } else if (kind === 'denim') denim(g, x, y, w, h, d.base, d.dark);
  else if (kind === 'stripe') stripes(g, x, y, w, h, d.base, d.patternColor || d.dark, 17 * sc);
  else if (kind === 'fair') {
    knit(g, x, y, w, h, 'rgba(190,160,110,.45)', sc);
    fair(g, x, y + h * 0.28, w, 32, d.accentColor || '#d9484f', pat, d.dark);
    fair(g, x, y + h * 0.72, w, 26, d.dark, pat, d.accentColor || '#d9484f');
    reindeer(g, x + w * 0.32, y + h * 0.52, 1.5, d.dark);
    reindeer(g, x + w * 0.62, y + h * 0.52, 1.5, d.dark);
  } else if (kind === 'floral') {
    shade(g, x, y, w, h, d.base, d.dark);
    sprigs(g, x, y, w, h, d.seed || 9, 8, pat, d.accentColor || '#d9484f', sc);
  } else if (kind === 'dots') {
    shade(g, x, y, w, h, d.base, d.dark);
    const r = rng(d.seed || 5);
    g.fillStyle = pat;
    g.globalAlpha = 0.65;
    for (let i = 0; i < 65; i++) {
      g.beginPath();
      g.arc(x + r() * w, y + r() * h, (2.6 + r() * 2.2) * sc, 0, TAU);
      g.fill();
    }
  } else if (kind === 'spark') {
    shade(g, x, y, w, h, d.base, d.dark);
    const r = rng(d.seed || 6);
    g.fillStyle = pat;
    for (let i = 0; i < 24; i++) g.fill(spark4(x + r() * w, y + r() * h, (3 + r() * 4) * sc));
  } else if (kind === 'sequin') {
    sequin(g, x, y, w, h, d.base, d.dark, d.accentColor || '#eda73f', pat, sc);
  } else if (kind === 'tropical') {
    tropical(g, x, y, w, h, d.base, d.dark, d.accentColor || '#3e7d5a', pat, d.seed || 19, sc);
  } else if (kind === 'tulle') {
    tullePattern(g, x, y, w, h, d.base, d.dark, pat, d.seed || 11, sc);
  } else if (kind === 'waterproof') {
    waterproof(g, x, y, w, h, d.base, d.dark, pat, d.seed || 7, sc);
  } else if (kind === 'oil_paint') {
    oilPaint(g, x, y, w, h, d.base, d.dark, d.accentColor || '#eda73f', pat, d.seed || 33, sc);
  } else if (kind === 'oil_floral') {
    oilFloral(g, x, y, w, h, d.base, d.dark, d.accentColor || '#e3a83b', pat, d.seed || 55, sc);
  } else if (kind === 'halloween') {
    halloweenPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#f58c28', pat, d.seed || 66, sc);
  } else if (kind === 'magic_stars') {
    magicStarsPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#f5c242', pat, d.seed || 71, sc);
  } else if (kind === 'mermaid_scales') {
    mermaidScalesPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#a6f7ef', pat, sc);
  } else if (kind === 'galaxy') {
    galaxyPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#ff8fd8', pat, d.seed || 88, sc);
  } else if (kind === 'patchwork') {
    patchworkPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#eda73f', pat, d.seed || 93, sc);
  } else if (kind === 'gears') {
    gearsPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#d49a42', pat, d.seed || 104, sc);
  } else if (kind === 'cyber_neon') {
    cyberNeonPattern(g, x, y, w, h, d.base, d.dark, d.accentColor || '#00f5ff', pat, d.seed || 207, sc);
  } else if (kind === 'plain') {
    shade(g, x, y, w, h, d.base, d.dark);
  }
}
