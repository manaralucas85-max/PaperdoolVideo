import {
  bow,
  ds,
  ell,
  flake,
  fur,
  heart,
  laceTrim,
  paper,
  RAD,
  rng,
  rr,
  scallop,
  smooth,
  spark4,
  spr,
  star5,
  stitch,
  stitchRR,
  tab,
  TAU,
  type SpriteObj,
} from './canvasUtils';
import { applyTexture, denim, knit, rib, sprigs, type TexStyleOpts } from './textures';
import type { GarmentBlueprint } from '../types/paperDoll';

export interface TopSprite {
  id: string;
  name: string;
  torso: SpriteObj;
  sleeve: SpriteObj;
  fly: SpriteObj;
  isAi?: boolean;
  blueprint?: GarmentBlueprint;
}

export interface BotSprite {
  id: string;
  name: string;
  main: SpriteObj;
  straps: SpriteObj | null;
  legPart: SpriteObj | null;
  fly: SpriteObj;
  isAi?: boolean;
  blueprint?: GarmentBlueprint;
}

export interface ShoeSprite {
  id: string;
  name: string;
  boot: SpriteObj;
  fly: SpriteObj;
  isAi?: boolean;
  blueprint?: GarmentBlueprint;
}

export interface AccSprite {
  id: string;
  name: string;
  type: string;
  main: SpriteObj;
  anchor: [number, number];
  head: boolean;
  fly: SpriteObj;
  isAi?: boolean;
  blueprint?: GarmentBlueprint;
}

function texOptsFromBlueprint(bp: GarmentBlueprint): TexStyleOpts {
  return {
    base: bp.baseColor,
    dark: bp.darkColor,
    patternColor: bp.patternColor,
    accentColor: bp.accentColor,
    tk: bp.darkColor,
    seed: bp.seed,
    scale: bp.patternScale || 1,
  };
}

function torsoPath(a: number, b: number, h: number, flare = 0): Path2D {
  const p = new Path2D();
  p.moveTo(-a, -84);
  p.quadraticCurveTo(0, -104, a, -84);
  p.bezierCurveTo(b, -10, b + 4 + flare * 20, h * 0.5, a + 2 + flare * 32, h);
  p.quadraticCurveTo(0, h + 22, -(a + 2 + flare * 32), h);
  p.bezierCurveTo(-b - 4 - flare * 20, h * 0.5, -b, -10, -a, -84);
  p.closePath();
  return p;
}

function sleevePath(w: number, len: number, style: string): Path2D {
  const p = new Path2D();
  if (style === 'puffed') {
    p.moveTo(-14, -16);
    p.bezierCurveTo(-w - 28, 12, -w - 24, len * 0.48, -w + 4, len * 0.62);
    p.bezierCurveTo(-w - 4, len * 0.78, -w + 4, len * 0.92, -w + 6, len);
    p.quadraticCurveTo(-w / 2 + 8, len + 14, 6, len);
    p.bezierCurveTo(10, len * 0.6, 14, 60, 18, -10);
    p.quadraticCurveTo(2, -24, -14, -16);
    p.closePath();
    return p;
  }
  if (style === 'bell') {
    p.moveTo(-14, -16);
    p.bezierCurveTo(-w, 30, -w - 4, len * 0.58, -w - 22, len);
    p.quadraticCurveTo(-w / 2, len + 20, 12, len);
    p.bezierCurveTo(10, len * 0.6, 14, 60, 18, -10);
    p.quadraticCurveTo(2, -24, -14, -16);
    p.closePath();
    return p;
  }
  p.moveTo(-14, -16);
  p.bezierCurveTo(-w - 6, 30, -w - 10, len * 0.62, -w + 2, len);
  p.quadraticCurveTo(-w / 2 + 8, len + 14, 6, len);
  p.bezierCurveTo(10, len * 0.6, 14, 60, 18, -10);
  p.quadraticCurveTo(2, -24, -14, -16);
  p.closePath();
  return p;
}

export function buildTopFromBlueprint(bp: GarmentBlueprint): TopSprite {
  const texD = texOptsFromBlueprint(bp);
  const cut = bp.cut;
  const isDress =
    cut === 'dress_summer' ||
    cut === 'dress_party' ||
    cut === 'dress_gala' ||
    cut === 'witch_dress' ||
    cut === 'junina_dress';
  const h =
    cut === 'cropped' || cut === 'tank_top' || cut === 'mermaid_top'
      ? 136
      : cut === 'tunic' || cut === 'artist_smock' || cut === 'magic_robe'
        ? 232
        : cut === 'raincoat' || cut === 'lab_coat' || cut === 'firefighter_coat'
          ? 258
          : cut === 'dress_summer'
            ? 334
            : cut === 'dress_party' || cut === 'junina_dress'
              ? 378
              : cut === 'witch_dress'
                ? 392
                : cut === 'dress_gala'
                  ? 462
                  : cut === 'coat' || cut === 'pilot_jacket' || cut === 'blazer_suit'
                    ? 204
                    : 194;
  const flare =
    (bp.hemCurve || 0) * 0.8 +
    (cut === 'tunic' || cut === 'artist_smock' || cut === 'magic_robe'
      ? 0.65
      : cut === 'raincoat' || cut === 'lab_coat' || cut === 'firefighter_coat'
        ? 0.85
        : cut === 'dress_summer'
          ? 2.1
          : cut === 'dress_party' || cut === 'witch_dress' || cut === 'junina_dress'
            ? 2.9
            : cut === 'dress_gala'
              ? 2.5
              : 0);

  const torsoH = isDress ? 760 : 580;
  const torso = spr(580, torsoH, 290, 215, (g) => {
    if (bp.collar === 'hood') {
      const hd = ell(0, -118, 128, 86);
      paper(g, hd, { fill: bp.darkColor });
      if (cut !== 'raincoat') {
        g.save();
        g.clip(hd);
        fur(g, -120, 120, -56, 22, bp.trimColor);
        g.restore();
      }
    }

    let p: Path2D;
    if (cut === 'poncho' || cut === 'cape') {
      const spread = cut === 'cape' ? 196 : 176;
      const capeH = cut === 'cape' ? 186 : 148;
      p = new Path2D();
      p.moveTo(-72, -96);
      p.quadraticCurveTo(0, -114, 72, -96);
      p.lineTo(spread, capeH);
      p.quadraticCurveTo(0, capeH + 46, -spread, capeH);
      p.closePath();
    } else if (cut === 'tank_top' || cut === 'mermaid_top') {
      p = new Path2D();
      p.moveTo(-82, -88);
      p.lineTo(-52, -88);
      p.quadraticCurveTo(0, -48, 52, -88);
      p.lineTo(82, -88);
      p.bezierCurveTo(96, -16, 102, 54, 102 + flare * 20, h);
      if (cut === 'mermaid_top') {
        scallop(p, 102 + flare * 20, -(102 + flare * 20), h, 24, true);
      } else {
        p.quadraticCurveTo(0, h + 18, -(102 + flare * 20), h);
      }
      p.bezierCurveTo(-102, 54, -96, -16, -82, -88);
      p.closePath();
    } else if (isDress) {
      const topW = 94;
      const waistY = 48;
      const waistW = 86;
      const hemW =
        cut === 'dress_party' || cut === 'witch_dress' || cut === 'junina_dress'
          ? 202 + flare * 12
          : cut === 'dress_gala'
            ? 192 + flare * 12
            : 176 + flare * 12;
      p = new Path2D();
      p.moveTo(-topW, -84);
      if (cut === 'dress_summer' || cut === 'dress_party' || cut === 'junina_dress') {
        p.lineTo(-54, -84);
        p.quadraticCurveTo(0, -46, 54, -84);
        p.lineTo(topW, -84);
      } else {
        p.quadraticCurveTo(0, -40, topW, -84);
      }
      p.bezierCurveTo(106, -24, waistW + 6, 18, waistW, waistY);
      p.bezierCurveTo(waistW + 38, waistY + (h - waistY) * 0.32, hemW + 10, h * 0.78, hemW, h);
      if (cut === 'witch_dress') {
        // Pointed gothic-fairy zig-zag hem
        const pts = 7;
        for (let k = pts - 1; k >= 0; k--) {
          const xMid = -hemW + ((k + 0.5) / pts) * (hemW * 2);
          const xNext = -hemW + (k / pts) * (hemW * 2);
          p.lineTo(xMid, h - 34);
          p.lineTo(xNext, h + (k % 2 === 0 ? 6 : -4));
        }
      } else if (bp.trim === 'scallop' || cut === 'junina_dress') {
        scallop(p, hemW, -hemW, h, 24, true);
      } else {
        p.quadraticCurveTo(0, h + 32, -hemW, h);
      }
      p.bezierCurveTo(-(hemW + 10), h * 0.78, -(waistW + 38), waistY + (h - waistY) * 0.32, -waistW, waistY);
      p.bezierCurveTo(-(waistW + 6), 18, -106, -24, -topW, -84);
      p.closePath();
    } else if (bp.trim === 'scallop') {
      const q = new Path2D();
      q.moveTo(-100, -82);
      q.quadraticCurveTo(0, -102, 100, -82);
      q.bezierCurveTo(112, -10, 114 + flare * 20, h * 0.5, 102 + flare * 24, h - 6);
      scallop(q, 102 + flare * 24, -(102 + flare * 24), h - 6, 17, true);
      q.bezierCurveTo(-(114 + flare * 20), h * 0.5, -112, -10, -100, -82);
      q.closePath();
      p = q;
    } else {
      const topW =
        cut === 'coat' ||
        cut === 'cardigan' ||
        cut === 'raincoat' ||
        cut === 'lab_coat' ||
        cut === 'space_suit' ||
        cut === 'firefighter_coat' ||
        cut === 'robot_armor'
          ? 110
          : 104;
      const midW =
        cut === 'coat' ||
        cut === 'raincoat' ||
        cut === 'lab_coat' ||
        cut === 'magic_robe' ||
        cut === 'firefighter_coat'
          ? 132
          : 120;
      p = torsoPath(topW, midW, h, flare);
    }

    paper(g, p, {
      fill: bp.baseColor,
      tex: (gg) => applyTexture(gg, bp.texture, -230, -120, 460, h + 160, texD),
    });

    if (bp.gloss || cut === 'raincoat') {
      g.save();
      g.clip(p);
      const gl = g.createLinearGradient(-130, -100, 130, h);
      gl.addColorStop(0, 'rgba(255,255,255,0)');
      gl.addColorStop(0.42, cut === 'raincoat' ? 'rgba(255,255,255,0.32)' : 'rgba(255,255,255,0.22)');
      gl.addColorStop(0.55, 'rgba(255,255,255,0)');
      g.fillStyle = gl;
      g.fillRect(-240, -120, 480, h + 170);
      g.restore();
    }

    if (cut === 'raincoat') {
      const flap = new Path2D();
      flap.moveTo(-106, -64);
      flap.quadraticCurveTo(-48, -14, -8, -18);
      flap.quadraticCurveTo(0, -10, 8, -18);
      flap.quadraticCurveTo(48, -14, 106, -64);
      flap.lineTo(106, -82);
      flap.quadraticCurveTo(0, -102, -106, -82);
      flap.closePath();
      paper(g, flap, { fill: bp.darkColor, border: 0, shadow: false, lw: 3 });
      stitchRR(g, -20, -68, 40, h + 56, 8, 'rgba(255,255,255,.55)');
    }

    if (cut === 'artist_smock') {
      // Painter's apron bib + brushes tucked in central front pocket
      const ap = new Path2D();
      rr(ap, -58, 22, 116, 86, 14);
      paper(g, ap, { fill: bp.trimColor, border: 6, shadow: false, lw: 2.8 });
      stitchRR(g, -50, 30, 100, 70, 10, 'rgba(138,95,60,.45)');
      // Colorful oil paint dabs on the smock pocket & apron hem
      const dabs: [number, number, number, number, string][] = [
        [-32, 62, 14, 7, '#d9484f'],
        [24, 78, 16, 8, '#3867b4'],
        [-6, 92, 13, 6, '#eda73f'],
        [-84, h - 42, 17, 8, '#3867b4'],
        [76, h - 32, 18, 8, '#d9484f'],
        [34, h - 56, 14, 7, '#3e7d5a'],
      ];
      dabs.forEach(([dx, dy, rx, ry, col], k) => {
        g.save();
        g.translate(dx, dy);
        g.rotate((k % 2 === 0 ? -1 : 1) * 0.35);
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(0, 0, rx, ry, 0, 0, TAU);
        g.fill();
        g.restore();
      });
      // Two miniature brushes peeking out of pocket
      [
        { x: -24, rot: -16, tip: '#d9484f' },
        { x: 18, rot: 14, tip: '#3867b4' },
      ].forEach((br) => {
        g.save();
        g.translate(br.x, 22);
        g.rotate(br.rot * RAD);
        const hnd = new Path2D();
        rr(hnd, -5, -42, 10, 48, 4);
        paper(g, hnd, { fill: '#b97e48', border: 4, shadow: false, lw: 2 });
        const fer = new Path2D();
        rr(fer, -5.5, -52, 11, 12, 2);
        paper(g, fer, { fill: '#dfe6ed', border: 3, shadow: false, lw: 1.8 });
        const hairs = new Path2D();
        hairs.moveTo(-6, -52);
        hairs.quadraticCurveTo(0, -70, 6, -52);
        hairs.closePath();
        paper(g, hairs, { fill: br.tip, border: 3, shadow: false, lw: 1.8 });
        g.restore();
      });
    }

    if (isDress) {
      g.save();
      g.clip(p);
      g.strokeStyle = 'rgba(40,30,30,.16)';
      g.lineWidth = 4;
      const pleats = cut === 'dress_party' ? 5 : 3;
      for (let k = -pleats; k <= pleats; k++) {
        g.beginPath();
        g.moveTo(k * 16, 56);
        g.lineTo(k * (cut === 'dress_party' ? 36 : 30), h + 16);
        g.stroke();
      }
      if (cut === 'dress_party') {
        const tierLine = new Path2D();
        tierLine.moveTo(-175, h * 0.64);
        scallop(tierLine, -175, 175, h * 0.64, 22, false);
        tierLine.lineTo(185, h + 10);
        tierLine.lineTo(-185, h + 10);
        tierLine.closePath();
        g.fillStyle = bp.trimColor;
        g.globalAlpha = 0.25;
        g.fill(tierLine);
      }
      g.restore();

      const sash = new Path2D();
      rr(sash, -88, 36, 176, 22, 10);
      paper(g, sash, { fill: bp.accentColor, border: 6, shadow: false, lw: 2.6 });
      bow(g, 0, 48, 17, bp.trimColor, 0);
    }

    if (cut === 'vest') {
      [-1, 1].forEach((s) => {
        const v = new Path2D();
        v.moveTo(s * 98, -66);
        v.bezierCurveTo(s * 106, 10, s * 104, 100, s * 96, h - 20);
        v.quadraticCurveTo(s * 60, h - 6, s * 30, h - 14);
        v.lineTo(s * 26, -34);
        v.quadraticCurveTo(s * 60, -64, s * 98, -66);
        v.closePath();
        paper(g, v, {
          fill: bp.accentColor,
          tex: (gg) => applyTexture(gg, bp.texture === 'dots' ? 'plain' : bp.texture, -120, -80, 240, 280, {
            ...texD,
            base: bp.accentColor,
            dark: bp.darkColor,
          }),
        });
        stitch(g, [[s * 92, -56], [s * 98, 90], [s * 90, h - 24]], 'rgba(255,245,230,.55)');
      });
    }

    if (cut === 'cardigan') {
      const center = new Path2D();
      center.moveTo(-26, -94);
      center.lineTo(26, -94);
      center.lineTo(22, h + 6);
      center.lineTo(-22, h + 6);
      center.closePath();
      paper(g, center, { fill: bp.trimColor, border: 0, shadow: false, lw: 3 });
      const placket = new Path2D();
      rr(placket, -10, -90, 20, h + 88, 8);
      paper(g, placket, { fill: bp.accentColor, border: 0, shadow: false, lw: 2.4 });
    } else if (cut === 'magic_robe') {
      // School shirt V-insert + striped house tie + golden house crest
      const shirtV = new Path2D();
      shirtV.moveTo(-42, -92);
      shirtV.lineTo(42, -92);
      shirtV.lineTo(14, 34);
      shirtV.lineTo(-14, 34);
      shirtV.closePath();
      paper(g, shirtV, { fill: bp.trimColor, border: 5, shadow: false, lw: 2.4 });
      const tie = new Path2D();
      tie.moveTo(-12, -82);
      tie.lineTo(12, -82);
      tie.lineTo(16, 26);
      tie.lineTo(0, 46);
      tie.lineTo(-16, 26);
      tie.closePath();
      paper(g, tie, { fill: bp.accentColor, border: 4, shadow: false, lw: 2.2 });
      // Open cloak edge & golden crest
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(-16, 36);
      g.lineTo(-28, h);
      g.moveTo(16, 36);
      g.lineTo(28, h);
      g.stroke();
      const crest = new Path2D();
      rr(crest, 38, -28, 34, 40, 12);
      paper(g, crest, { fill: bp.accentColor, border: 4, shadow: false, lw: 2 });
      g.fillStyle = bp.trimColor;
      g.fill(star5(55, -8, 10, 0));
    } else if (cut === 'mermaid_top') {
      // Double scalloped seashells + pearl necklace & starfish centerpiece
      [-1, 1].forEach((s) => {
        const sh = ell(s * 42, -14, 46, 36);
        paper(g, sh, { fill: bp.accentColor, border: 7, shadow: false, lw: 2.8 });
        g.strokeStyle = 'rgba(255,255,255,.65)';
        g.lineWidth = 2.4;
        for (let rIdx = -1; rIdx <= 1; rIdx++) {
          g.beginPath();
          g.moveTo(s * 42, 16);
          g.lineTo(s * 42 + rIdx * 20, -40);
          g.stroke();
        }
      });
      // Pearl strand
      for (let pIdx = -4; pIdx <= 4; pIdx++) {
        g.fillStyle = bp.trimColor;
        g.beginPath();
        g.arc(pIdx * 16, -68 + Math.abs(pIdx) * -4, 6.5, 0, TAU);
        g.fill();
      }
      g.fillStyle = bp.trimColor;
      g.fill(star5(0, -10, 15, 0.2));
    } else if (cut === 'space_suit') {
      // Astronaut chest control module & shoulder harness straps
      [-1, 1].forEach((s) => {
        const strap = new Path2D();
        rr(strap, s * 64 - 12, -88, 24, h + 64, 8);
        paper(g, strap, { fill: bp.darkColor, border: 4, shadow: false, lw: 2 });
      });
      const panel = new Path2D();
      rr(panel, -54, -40, 108, 76, 14);
      paper(g, panel, { fill: bp.trimColor, border: 6, shadow: false, lw: 2.6 });
      const leds: [number, number, string][] = [
        [-28, -14, '#00e5ff'],
        [0, -14, '#ff4b72'],
        [28, -14, '#ffe066'],
      ];
      leds.forEach(([lx, ly, lc]) => {
        g.fillStyle = lc;
        g.beginPath();
        g.arc(lx, ly, 10, 0, TAU);
        g.fill();
        g.strokeStyle = 'rgba(40,40,60,.45)';
        g.lineWidth = 2;
        g.stroke();
      });
      const screen = new Path2D();
      rr(screen, -36, 8, 72, 18, 6);
      paper(g, screen, { fill: bp.accentColor, border: 3, shadow: false, lw: 1.8 });
    } else if (cut === 'junina_dress') {
      // Checkered festive apron, ruffled neckline & colorful satin ribbons
      const bib = new Path2D();
      rr(bib, -54, -64, 108, 86, 12);
      paper(g, bib, {
        fill: bp.trimColor,
        border: 5,
        shadow: false,
        lw: 2.4,
        tex: (gg) => applyTexture(gg, 'gingham', -60, -70, 120, 100, { ...texD, base: bp.trimColor, patternColor: bp.accentColor }),
      });
      const apron = new Path2D();
      apron.moveTo(-72, 54);
      apron.lineTo(72, 54);
      apron.lineTo(108, h - 54);
      scallop(apron, 108, -108, h - 54, 18, true);
      apron.closePath();
      paper(g, apron, {
        fill: bp.trimColor,
        border: 7,
        shadow: false,
        lw: 2.6,
        tex: (gg) => applyTexture(gg, 'patchwork', -115, 50, 230, h - 80, texD),
      });
      // Ribbons around waist & skirt
      bow(g, -92, 56, 18, '#eda73f', -16);
      bow(g, 92, 56, 18, '#3e7d5a', 16);
    } else if (cut === 'lab_coat') {
      // Crisp open doctor/scientist lab coat with inner shirt, tie & stethoscope/pen pocket
      const inner = new Path2D();
      inner.moveTo(-36, -94);
      inner.lineTo(36, -94);
      inner.lineTo(26, h);
      inner.lineTo(-26, h);
      inner.closePath();
      paper(g, inner, { fill: bp.accentColor, border: 5, shadow: false, lw: 2.4 });
      const tie = new Path2D();
      tie.moveTo(-10, -84);
      tie.lineTo(10, -84);
      tie.lineTo(12, 20);
      tie.lineTo(0, 36);
      tie.lineTo(-12, 20);
      tie.closePath();
      paper(g, tie, { fill: bp.darkColor, border: 3, shadow: false, lw: 2 });
      // Lapels
      [-1, 1].forEach((s) => {
        const lap = new Path2D();
        lap.moveTo(s * 36, -90);
        lap.lineTo(s * 68, -42);
        lap.lineTo(s * 24, 14);
        lap.closePath();
        paper(g, lap, { fill: bp.trimColor, border: 4, shadow: false, lw: 2 });
      });
      // Pocket with red medical cross or pens
      const pk = new Path2D();
      rr(pk, 36, -12, 42, 48, 8);
      paper(g, pk, { fill: bp.trimColor, border: 4, shadow: false, lw: 2 });
      g.fillStyle = '#d9484f';
      g.fillRect(53, 2, 8, 24);
      g.fillRect(45, 10, 24, 8);
    } else if (cut === 'chef_jacket') {
      // Double-breasted chef jacket with two rows of buttons + neckerchief
      const panel = new Path2D();
      rr(panel, -42, -88, 84, h + 74, 12);
      paper(g, panel, { fill: bp.trimColor, border: 5, shadow: false, lw: 2.4 });
      [-1, 1].forEach((s) => {
        [-30, 20, 70, 120].filter((y) => y < h - 18).forEach((y) => {
          g.fillStyle = bp.darkColor;
          g.beginPath();
          g.arc(s * 24, y, 7, 0, TAU);
          g.fill();
        });
      });
      // Chef neckerchief bow
      const neck = new Path2D();
      neck.moveTo(-54, -92);
      neck.quadraticCurveTo(0, -48, 54, -92);
      neck.lineTo(38, -72);
      neck.lineTo(0, -42);
      neck.lineTo(-38, -72);
      neck.closePath();
      paper(g, neck, { fill: bp.accentColor, border: 5, shadow: false, lw: 2.4 });
    } else if (cut === 'steampunk_corset') {
      // Victorian lace-up leather corset over blouse + brass chain
      const corset = new Path2D();
      corset.moveTo(-88, -12);
      corset.quadraticCurveTo(0, 6, 88, -12);
      corset.lineTo(94, h - 12);
      corset.quadraticCurveTo(0, h + 16, -94, h - 12);
      corset.closePath();
      paper(g, corset, {
        fill: bp.darkColor,
        border: 7,
        shadow: false,
        lw: 2.8,
        tex: (gg) => applyTexture(gg, 'gears', -100, -20, 200, h + 30, texD),
      });
      // Brass buckles & cross-lacing
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 4.5;
      for (let i = 0; i < 3; i++) {
        const ly = 8 + i * 38;
        g.beginPath();
        g.moveTo(-22, ly);
        g.lineTo(22, ly + 26);
        g.moveTo(22, ly);
        g.lineTo(-22, ly + 26);
        g.stroke();
      }
      // Hanging pocket watch charm
      g.fillStyle = bp.accentColor;
      g.beginPath();
      g.arc(54, 118, 16, 0, TAU);
      g.fill();
      g.fillStyle = '#fff8ec';
      g.beginPath();
      g.arc(54, 118, 10, 0, TAU);
      g.fill();
    } else if (cut === 'cyber_jacket') {
      // Futuristic neon glowing lapel lines + cyber chest badge
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 7;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-66, -78);
      g.lineTo(-28, 36);
      g.lineTo(-28, h - 12);
      g.moveTo(66, -78);
      g.lineTo(28, 36);
      g.lineTo(28, h - 12);
      g.stroke();
      const core = new Path2D();
      rr(core, -24, -18, 48, 22, 10);
      paper(g, core, { fill: bp.trimColor, border: 4, shadow: false, lw: 2 });
      g.fillStyle = bp.accentColor;
      g.beginPath();
      g.arc(0, -7, 7, 0, TAU);
      g.fill();
    } else if (cut === 'firefighter_coat') {
      // High-visibility reflective bands, storm placket & firefighter shield crest
      const band1 = new Path2D();
      rr(band1, -118, 28, 236, 22, 6);
      paper(g, band1, { fill: bp.accentColor || '#ffe14d', border: 4, shadow: false, lw: 2 });
      const band2 = new Path2D();
      rr(band2, -130, h - 54, 260, 22, 6);
      paper(g, band2, { fill: bp.accentColor || '#ffe14d', border: 4, shadow: false, lw: 2 });
      g.fillStyle = bp.trimColor;
      g.fillRect(-114, 34, 228, 8);
      g.fillRect(-126, h - 48, 252, 8);
      const placket = new Path2D();
      rr(placket, -14, -84, 28, h + 74, 8);
      paper(g, placket, { fill: bp.darkColor, border: 4, shadow: false, lw: 2 });
      [-44, 4, 52, 100].forEach((cy) => {
        const cl = new Path2D();
        rr(cl, -18, cy, 36, 12, 4);
        paper(g, cl, { fill: '#dfe6ed', border: 3, shadow: false, lw: 1.8 });
      });
      // Shield badge
      const badge = smooth([[48, -56], [78, -56], [82, -24], [63, -8], [44, -24]]);
      paper(g, badge, { fill: '#f7c948', border: 4, shadow: false, lw: 2 });
    } else if (cut === 'police_uniform') {
      // Officer uniform with epaulets, tie, pockets & golden star badge
      [-1, 1].forEach((s) => {
        const ep = new Path2D();
        rr(ep, s * 56 - 24, -92, 48, 16, 6);
        paper(g, ep, { fill: bp.darkColor, border: 4, shadow: false, lw: 2 });
        const pk = new Path2D();
        rr(pk, s * 52 - 22, -18, 44, 46, 8);
        paper(g, pk, { fill: bp.darkColor, border: 4, shadow: false, lw: 2 });
      });
      const tie = new Path2D();
      tie.moveTo(-11, -86);
      tie.lineTo(11, -86);
      tie.lineTo(14, 24);
      tie.lineTo(0, 42);
      tie.lineTo(-14, 24);
      tie.closePath();
      paper(g, tie, { fill: bp.darkColor, border: 4, shadow: false, lw: 2 });
      paper(g, star5(-52, -46, 17, 0), { fill: bp.accentColor || '#f7c948', border: 4, shadow: false, lw: 2 });
    } else if (cut === 'pilot_jacket') {
      // Tailored aviator captain jacket with lapels, tie & gold wings badge
      const shirtV = new Path2D();
      shirtV.moveTo(-34, -92);
      shirtV.lineTo(34, -92);
      shirtV.lineTo(0, 12);
      shirtV.closePath();
      paper(g, shirtV, { fill: bp.trimColor, border: 4, shadow: false, lw: 2 });
      const tie = new Path2D();
      tie.moveTo(-10, -86);
      tie.lineTo(10, -86);
      tie.lineTo(12, 16);
      tie.lineTo(0, 32);
      tie.lineTo(-12, 16);
      tie.closePath();
      paper(g, tie, { fill: bp.darkColor, border: 3, shadow: false, lw: 2 });
      [-1, 1].forEach((s) => {
        const lap = new Path2D();
        lap.moveTo(s * 34, -90);
        lap.lineTo(s * 66, -42);
        lap.lineTo(s * 20, 12);
        lap.closePath();
        paper(g, lap, { fill: bp.darkColor, border: 4, shadow: false, lw: 2 });
      });
      // Aviator gold wings emblem
      const wings = smooth([[24, -38], [50, -46], [84, -44], [70, -28], [50, -24], [34, -28]]);
      paper(g, wings, { fill: bp.accentColor || '#f7c948', border: 4, shadow: false, lw: 2 });
    } else if (cut === 'engineer_vest') {
      // Crisp shirt under bright hi-vis safety vest + reflective bands + ruler pocket
      const shirt = new Path2D();
      rr(shirt, -44, -92, 88, h + 74, 12);
      paper(g, shirt, { fill: bp.trimColor, border: 4, shadow: false, lw: 2.2 });
      [-1, 1].forEach((s) => {
        const vestHalf = new Path2D();
        vestHalf.moveTo(s * 30, -90);
        vestHalf.lineTo(s * 96, -82);
        vestHalf.lineTo(s * 108, h - 10);
        vestHalf.lineTo(s * 24, h - 10);
        vestHalf.closePath();
        paper(g, vestHalf, { fill: bp.accentColor || '#ff9b26', border: 5, shadow: false, lw: 2.4 });
        const refl = new Path2D();
        rr(refl, s < 0 ? -104 : 26, 26, 78, 18, 5);
        paper(g, refl, { fill: '#eef6fa', border: 3, shadow: false, lw: 1.8 });
      });
      // Ruler peeking from chest pocket
      const ruler = new Path2D();
      rr(ruler, 44, -44, 16, 48, 3);
      paper(g, ruler, { fill: '#f7c948', border: 3, shadow: false, lw: 1.8 });
      const epk = new Path2D();
      rr(epk, 36, -16, 38, 36, 7);
      paper(g, epk, { fill: bp.darkColor, border: 4, shadow: false, lw: 2 });
    } else if (cut === 'blazer_suit') {
      // Crisp executive/teacher tailored blazer with V-lapels, blouse & pocket square
      const blouse = new Path2D();
      blouse.moveTo(-36, -92);
      blouse.lineTo(36, -92);
      blouse.lineTo(0, 26);
      blouse.closePath();
      paper(g, blouse, { fill: bp.trimColor, border: 4, shadow: false, lw: 2.2 });
      [-1, 1].forEach((s) => {
        const lap = new Path2D();
        lap.moveTo(s * 36, -90);
        lap.lineTo(s * 68, -36);
        lap.lineTo(s * 18, 22);
        lap.closePath();
        paper(g, lap, { fill: bp.darkColor, border: 4, shadow: false, lw: 2 });
      });
      const sq = smooth([[38, -28], [52, -46], [68, -34], [70, -18], [38, -18]]);
      paper(g, sq, { fill: bp.accentColor, border: 3, shadow: false, lw: 1.8 });
    } else if (cut === 'robot_armor') {
      // Segmented mecha/robot chest plates, rivets & glowing reactor core
      const plate = new Path2D();
      rr(plate, -84, -68, 168, 108, 20);
      paper(g, plate, { fill: bp.darkColor, border: 6, shadow: false, lw: 2.6 });
      const abdomen = new Path2D();
      rr(abdomen, -64, 48, 128, h - 72, 14);
      paper(g, abdomen, { fill: bp.trimColor, border: 5, shadow: false, lw: 2.2 });
      g.strokeStyle = bp.darkColor;
      g.lineWidth = 3.5;
      for (let ry = 76; ry < h - 32; ry += 32) {
        g.beginPath();
        g.moveTo(-54, ry);
        g.lineTo(54, ry);
        g.stroke();
      }
      // Glowing chest core reactor
      const glow = g.createRadialGradient(0, -14, 4, 0, -14, 34);
      glow.addColorStop(0, bp.accentColor || '#00f5ff');
      glow.addColorStop(1, 'rgba(0,245,255,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(0, -14, 34, 0, TAU);
      g.fill();
      paper(g, ell(0, -14, 24, 24), { fill: bp.accentColor || '#00f5ff', border: 5, shadow: false, lw: 2.4 });
      paper(g, ell(0, -14, 11, 11), { fill: '#ffffff', border: 2, shadow: false, lw: 1.5 });
      // Corner rivets
      [[-68, -52], [68, -52], [-68, 22], [68, 22]].forEach(([rx, ry]) => {
        g.fillStyle = bp.trimColor;
        g.beginPath();
        g.arc(rx, ry, 5, 0, TAU);
        g.fill();
      });
    }

    // Motifs
    if (bp.motif === 'flake') {
      flake(g, -54, 16, 22, bp.patternColor, 0.2);
      flake(g, 54, 16, 22, bp.patternColor, 0.7);
      flake(g, 0, Math.min(108, h - 42), 25, bp.patternColor, 0.4);
    } else if (bp.motif === 'stars') {
      g.fillStyle = bp.accentColor;
      g.fill(star5(-52, 16, 18, 0.2));
      g.fill(star5(52, 16, 18, 0.7));
      g.fill(star5(0, Math.min(102, h - 44), 22, 0.1));
    } else if (bp.motif === 'hearts') {
      g.fillStyle = bp.accentColor;
      g.fill(heart(-50, 24, 16));
      g.fill(heart(50, 24, 16));
      g.fill(heart(0, Math.min(102, h - 40), 20));
    } else if (bp.motif === 'embroidery') {
      sprigs(g, -85, -35, 170, h - 10, bp.seed || 14, 6, bp.trimColor, bp.accentColor, 1.05);
    } else if (bp.motif === 'toggles') {
      const pl = new Path2D();
      rr(pl, -15, -92, 30, h + 92, 14);
      paper(g, pl, { fill: bp.trimColor, border: 0, shadow: false, lw: 0 });
      g.save();
      g.clip(pl);
      [-70, -16, 38, 92, 146].filter((y) => y < h - 24).forEach((y) => fur(g, -14, 14, y, 15, bp.trimColor));
      g.restore();
      [-6, 64, 134].filter((y) => y < h - 30).forEach((y) => {
        g.strokeStyle = bp.darkColor;
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(-34, y);
        g.quadraticCurveTo(-46, y + 8, -34, y + 16);
        g.stroke();
        const tg = ell(-22, y + 8, 13, 8);
        g.fillStyle = bp.accentColor;
        g.fill(tg);
        g.strokeStyle = 'rgba(120,80,30,.6)';
        g.lineWidth = 2.4;
        g.stroke(tg);
      });
    } else if (bp.motif === 'zip') {
      const z = new Path2D();
      rr(z, -6, -88, 12, h + 92, 6);
      paper(g, z, { fill: bp.trimColor, border: 0, shadow: false, lw: 2.6, line: 'rgba(150,120,110,.5)' });
      g.save();
      g.setLineDash([5, 5]);
      g.strokeStyle = 'rgba(90,80,80,.55)';
      g.lineWidth = 2.4;
      g.beginPath();
      g.moveTo(0, -84);
      g.lineTo(0, h);
      g.stroke();
      g.restore();
      const pu = ell(0, 26, 9, 13);
      g.fillStyle = bp.accentColor;
      g.fill(pu);
      g.strokeStyle = 'rgba(120,80,30,.6)';
      g.lineWidth = 2.2;
      g.stroke(pu);
    } else if (bp.motif === 'buttons') {
      if (cut !== 'cardigan') {
        const sh = new Path2D();
        sh.moveTo(-26, -96);
        sh.lineTo(26, -96);
        sh.lineTo(22, h + 6);
        sh.lineTo(-22, h + 6);
        sh.closePath();
        paper(g, sh, { fill: bp.trimColor, border: 0, shadow: false, lw: 3 });
      }
      [0, 50, 100, 150].filter((y) => y < h - 20).forEach((y) => {
        g.fillStyle = bp.accentColor;
        g.beginPath();
        g.arc(0, y, 8.5, 0, TAU);
        g.fill();
        g.strokeStyle = 'rgba(90,60,30,.55)';
        g.lineWidth = 2.4;
        g.stroke();
      });
    } else if (bp.motif === 'laces') {
      g.strokeStyle = bp.trimColor;
      g.lineWidth = 5;
      g.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const y = -6 + i * 38;
        if (y + 30 < h) {
          g.beginPath();
          g.moveTo(-26, y);
          g.lineTo(26, y + 30);
          g.moveTo(26, y);
          g.lineTo(-26, y + 30);
          g.stroke();
        }
      }
    } else if (bp.motif === 'bands') {
      g.save();
      g.clip(p);
      [
        [bp.accentColor, -70, 28],
        [bp.trimColor, -34, 12],
        [bp.darkColor, 20, 24],
        [bp.trimColor, 62, 12],
      ].forEach((b) => {
        g.fillStyle = String(b[0]);
        g.fillRect(-210, Number(b[1]), 420, Number(b[2]));
      });
      g.restore();
    } else if (bp.motif === 'bow') {
      bow(g, 0, -48, 22, bp.accentColor, 0);
    }

    if (bp.pockets && cut !== 'poncho' && cut !== 'cape') {
      const py = Math.min(112, h - 62);
      [-1, 1].forEach((s) => {
        const pk = new Path2D();
        rr(pk, s * 66 - 24, py, 48, 40, 10);
        paper(g, pk, { fill: bp.darkColor, border: 0, shadow: false, lw: 3 });
        stitchRR(g, s * 66 - 19, py + 5, 38, 30, 8, 'rgba(255,245,235,.65)');
      });
    }

    if (bp.belt && cut !== 'poncho' && cut !== 'cape') {
      const by = Math.min(82, h - 48);
      const bPath = new Path2D();
      rr(bPath, -112, by, 224, 24, 9);
      paper(g, bPath, { fill: bp.accentColor, border: 6, shadow: false, lw: 2.6 });
      const buckle = new Path2D();
      rr(buckle, -20, by - 4, 40, 32, 8);
      paper(g, buckle, { fill: bp.trimColor, border: 5, shadow: false, lw: 2.4 });
      g.fillStyle = bp.accentColor;
      g.fillRect(-9, by + 4, 18, 16);
    }

    // Bottom trim
    const hemW = isDress
      ? cut === 'dress_party'
        ? 202 + flare * 12
        : cut === 'dress_gala'
          ? 192 + flare * 12
          : 176 + flare * 12
      : 104 + flare * 30;
    if (bp.trim === 'rib' && cut !== 'poncho' && cut !== 'cape' && !isDress) {
      const hem = new Path2D();
      rr(hem, -hemW, h - 10, hemW * 2, 34, 14);
      paper(g, hem, { fill: bp.accentColor, border: 8, shadow: false, lw: 3 });
      rib(g, -hemW + 4, h - 6, hemW * 2 - 8, 26, 'rgba(255,255,255,.35)');
    } else if (bp.trim === 'fur') {
      const fw = cut === 'poncho' || cut === 'cape' ? 168 : hemW + 12;
      fur(g, -fw, fw, h + 2, 22, bp.trimColor);
    } else if (bp.trim === 'fringe') {
      const fw = cut === 'poncho' || cut === 'cape' ? 164 : hemW;
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 6;
      g.lineCap = 'round';
      for (let i = -9; i <= 9; i++) {
        const x = (i / 9) * fw;
        const y = h - 4 + Math.cos(i * 0.34) * 8;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + Math.sin(i) * 4, y + 28);
        g.stroke();
      }
    } else if (bp.trim === 'lace') {
      const fw = cut === 'poncho' || cut === 'cape' ? 162 : hemW;
      laceTrim(g, -fw, fw, h + 4, 13, bp.trimColor);
    } else if (bp.trim === 'ruffle') {
      const fw = cut === 'poncho' || cut === 'cape' ? 162 : hemW;
      const rf = new Path2D();
      rf.moveTo(-fw, h - 8);
      scallop(rf, -fw, fw, h + 14, 18, false);
      rf.lineTo(fw, h - 8);
      rf.closePath();
      paper(g, rf, { fill: bp.trimColor, border: 7, shadow: false, lw: 2.6 });
    }

    // Collar
    if (bp.collar === 'rib') {
      const c = new Path2D();
      rr(c, -54, -108, 108, 32, 14);
      paper(g, c, { fill: bp.accentColor, border: 8, shadow: false, lw: 3 });
      rib(g, -50, -104, 100, 24, 'rgba(255,255,255,.35)');
    } else if (bp.collar === 'turtleneck') {
      const c = new Path2D();
      rr(c, -52, -132, 104, 54, 18);
      paper(g, c, { fill: bp.accentColor, border: 9, shadow: false, lw: 3 });
      rib(g, -46, -126, 92, 42, 'rgba(255,255,255,.32)');
    } else if (bp.collar === 'fur') {
      const c = new Path2D();
      c.moveTo(-74, -96);
      c.quadraticCurveTo(0, -128, 74, -96);
      c.quadraticCurveTo(80, -64, 58, -56);
      c.quadraticCurveTo(0, -80, -58, -56);
      c.quadraticCurveTo(-80, -64, -74, -96);
      c.closePath();
      paper(g, c, { fill: bp.trimColor, border: 9, shadow: false, lw: 3, line: 'rgba(150,120,90,.4)' });
      fur(g, -64, 64, -78, 17, bp.trimColor);
    } else if (bp.collar === 'petal' || bp.collar === 'peter_pan') {
      [-1, 1].forEach((s) =>
        paper(g, ell(s * 30, -84, 34, 21), { fill: bp.trimColor, border: 7, shadow: false, lw: 3 })
      );
      if (bp.collar === 'peter_pan') {
        bow(g, 0, -70, 14, bp.accentColor, 0);
      }
    } else if (bp.collar === 'shirt') {
      const c = new Path2D();
      c.moveTo(-58, -104);
      c.quadraticCurveTo(0, -84, 58, -104);
      c.quadraticCurveTo(60, -74, 40, -64);
      c.quadraticCurveTo(0, -52, -40, -64);
      c.quadraticCurveTo(-60, -74, -58, -104);
      c.closePath();
      paper(g, c, { fill: bp.accentColor, border: 8, shadow: false, lw: 3 });
    } else if (bp.collar === 'hood' && cut !== 'raincoat') {
      fur(g, -62, 62, -84, 18, bp.trimColor);
    } else if (bp.collar === 'scarf') {
      const s1 = new Path2D();
      rr(s1, -80, -98, 160, 46, 22);
      paper(g, s1, { fill: bp.accentColor, border: 9, shadow: false, lw: 3, line: 'rgba(160,105,30,.55)' });
      g.save();
      g.clip(s1);
      knit(g, -84, -100, 168, 50, 'rgba(160,105,30,.55)');
      g.restore();
      const t1 = new Path2D();
      rr(t1, -64, -56, 44, 142, 15);
      paper(g, t1, { fill: bp.accentColor, border: 9, shadow: false, lw: 3, line: 'rgba(160,105,30,.55)' });
      g.save();
      g.clip(t1);
      knit(g, -66, -58, 48, 146, 'rgba(160,105,30,.55)');
      g.restore();
    }
  });

  const sleeve = spr(220, 340, 110, 58, (g) => {
    if (bp.sleeveStyle === 'sleeveless' || cut === 'poncho' || cut === 'cape' || cut === 'tank_top' || cut === 'mermaid_top') {
      if (cut === 'vest') {
        const p = ell(-22, 58, 57, 64);
        paper(g, p, { fill: bp.baseColor, tex: (gg) => applyTexture(gg, bp.texture, -80, -10, 120, 140, texD) });
        const b = new Path2D();
        rr(b, -50, 110, 58, 24, 11);
        paper(g, b, { fill: bp.trimColor, border: 7, shadow: false, lw: 3 });
      } else if (cut === 'dress_summer' || cut === 'dress_party' || cut === 'mermaid_top') {
        const cap = ell(-18, 16, 36, 30);
        paper(g, cap, { fill: bp.trimColor, border: 6, shadow: false, lw: 2.5 });
      }
      return;
    }
    const slW =
      cut === 'coat' ||
      cut === 'raincoat' ||
      cut === 'lab_coat' ||
      cut === 'space_suit' ||
      cut === 'firefighter_coat' ||
      cut === 'robot_armor'
        ? 52
        : 46;
    const p = sleevePath(slW, isDress && bp.sleeveStyle === 'puffed' ? 112 : 194, bp.sleeveStyle);
    paper(g, p, {
      fill: bp.baseColor,
      tex: (gg) => applyTexture(gg, bp.texture === 'fair' ? 'knit' : bp.texture, -95, -25, 160, 260, texD),
    });
    if (bp.trim === 'fur') {
      g.save();
      g.translate(-24, 196);
      fur(g, -30, 30, 0, 16, bp.trimColor);
      g.restore();
    } else if (bp.trim === 'lace') {
      laceTrim(g, -54, 4, 196, 10, bp.trimColor);
    } else if (!(isDress && bp.sleeveStyle === 'puffed')) {
      const c = new Path2D();
      rr(c, -50, 182, 62, 28, 12);
      paper(g, c, { fill: bp.accentColor, border: 7, shadow: false, lw: 3 });
    }
  });

  const flyH = isDress ? 780 : 580;
  const fly = spr(640, flyH, 320, 235, (g) => {
    ds(g, sleeve, -78, -67, { rot: 7 });
    ds(g, sleeve, 78, -67, { rot: 7, mirror: true });
    ds(g, torso, 0, 0);
    tab(g, -165, 52, 180);
    tab(g, 165, 52, 0);
  });

  return {
    id: bp.id,
    name: bp.name,
    torso,
    sleeve,
    fly,
    isAi: bp.isAi,
    blueprint: bp,
  };
}

function hipPath(): Path2D {
  const p = new Path2D();
  p.moveTo(-84, -14);
  p.bezierCurveTo(-92, 20, -92, 66, -84, 100);
  p.quadraticCurveTo(-46, 112, -12, 106);
  p.quadraticCurveTo(0, 84, 12, 106);
  p.quadraticCurveTo(46, 112, 84, 100);
  p.bezierCurveTo(92, 66, 92, 20, 84, -14);
  p.quadraticCurveTo(0, 4, -84, -14);
  p.closePath();
  return p;
}

function pantLeg(wide = false): Path2D {
  const p = new Path2D();
  const wL = wide ? -46 : -32;
  const wR = wide ? 36 : 24;
  p.moveTo(-32, 30);
  p.bezierCurveTo(wL - 4, 150, wL - 2, 250, wL, 308);
  p.lineTo(wL, 322);
  p.quadraticCurveTo(-2, 338, wR, 322);
  p.lineTo(wR, 308);
  p.bezierCurveTo(wR + 4, 250, 28, 150, 26, 30);
  p.quadraticCurveTo(-2, 18, -32, 30);
  p.closePath();
  return p;
}

export function buildBotFromBlueprint(bp: GarmentBlueprint): BotSprite {
  const texD = texOptsFromBlueprint(bp);
  const cut = bp.cut;
  const isPants = cut === 'pants' || cut === 'wide_pants' || cut === 'overall';
  const isSkirt = cut === 'skirt' || cut === 'pleated' || cut === 'long' || cut === 'cyber_skirt';
  const flare = (bp.hemCurve || 0) * 30;

  const main = spr(540, 560, 270, 75, (g) => {
    if (isSkirt) {
      const w = (cut === 'long' ? 162 : cut === 'pleated' ? 176 : 164) + flare;
      const h = cut === 'long' ? 280 : 186;
      const p = new Path2D();
      p.moveTo(-82, 4);
      p.lineTo(-w, h);
      if (bp.trim === 'scallop') scallop(p, -w, w, h, Math.max(18, w / 5), false);
      else p.quadraticCurveTo(0, h + 22, w, h);
      p.lineTo(82, 4);
      p.quadraticCurveTo(0, 18, -82, 4);
      p.closePath();

      paper(g, p, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -220, -10, 440, h + 50, texD),
      });

      g.save();
      g.clip(p);
      const pleatCount = cut === 'pleated' ? 5 : 2;
      g.strokeStyle = 'rgba(40,30,26,.22)';
      g.lineWidth = cut === 'pleated' ? 4 : 5;
      for (let k = -pleatCount; k <= pleatCount; k++) {
        g.beginPath();
        g.moveTo((k * 76) / pleatCount, 10);
        g.lineTo((k * (w * 0.9)) / pleatCount, h + 10);
        g.stroke();
      }
      g.restore();

      if (bp.trim === 'fur') fur(g, -w + 4, w - 4, h + 4, 20, bp.trimColor);
      else if (bp.trim === 'lace') laceTrim(g, -w + 8, w - 8, h + 6, 13, bp.trimColor);
      else if (bp.trim === 'ruffle') {
        const rf = new Path2D();
        rf.moveTo(-w + 4, h - 6);
        scallop(rf, -w + 4, w - 4, h + 14, 18, false);
        rf.lineTo(w - 4, h - 6);
        rf.closePath();
        paper(g, rf, { fill: bp.trimColor, border: 7, shadow: false, lw: 2.5 });
      }

      if (bp.motif === 'buttons') {
        [26, 68, 110].forEach((y) => {
          g.fillStyle = bp.accentColor;
          g.beginPath();
          g.arc(0, y, 8, 0, TAU);
          g.fill();
          g.strokeStyle = 'rgba(150,100,30,.6)';
          g.lineWidth = 2.2;
          g.stroke();
        });
      }
      if (bp.pockets) {
        [-1, 1].forEach((s) => {
          const pk = new Path2D();
          rr(pk, s * 62 - 24, 58, 48, 42, 10);
          paper(g, pk, { fill: bp.darkColor, border: 0, shadow: false, lw: 3 });
          stitchRR(g, s * 62 - 19, 63, 38, 32, 8, 'rgba(240,246,255,.7)');
        });
      }
      if (bp.motif === 'hearts') {
        g.fillStyle = bp.accentColor;
        g.fill(heart(-72, 128, 12));
        g.fill(heart(72, 128, 12));
      } else if (bp.motif === 'stars') {
        g.fillStyle = bp.accentColor;
        g.fill(star5(-70, 126, 13, 0.2));
        g.fill(star5(70, 126, 13, 0.7));
      }
      stitch(g, [[-w + 14, h - 8], [0, h + 10], [w - 14, h - 8]], 'rgba(255,245,230,.6)');
    } else if (cut === 'tutu') {
      const layers = [
        { w0: 84, w1: 186 + flare, y0: 4, y1: 196, fill: bp.trimColor },
        { w0: 82, w1: 170 + flare * 0.7, y0: 2, y1: 158, fill: bp.baseColor },
        { w0: 80, w1: 148 + flare * 0.4, y0: 0, y1: 112, fill: bp.accentColor },
      ];
      layers.forEach((L, k) => {
        const p = new Path2D();
        p.moveTo(-L.w0, L.y0);
        p.bezierCurveTo(-L.w1 - 16, L.y1 * 0.55, -L.w1 - 8, L.y1 - 12, -L.w1, L.y1);
        scallop(p, -L.w1, L.w1, L.y1, 20 + k * 2, false);
        p.bezierCurveTo(L.w1 + 8, L.y1 - 12, L.w1 + 16, L.y1 * 0.55, L.w0, L.y0);
        p.closePath();
        paper(g, p, {
          fill: L.fill,
          shadow: k === 0,
          border: 9,
          lw: 3,
          tex: (gg) =>
            applyTexture(gg, bp.texture === 'plain' ? 'tulle' : bp.texture, -L.w1 - 20, L.y0, (L.w1 + 20) * 2, L.y1 + 20, {
              ...texD,
              base: L.fill,
              seed: (bp.seed || 17) + k,
            }),
        });
      });
      g.fillStyle = 'rgba(255,255,255,.85)';
      [[-86, 86], [0, 126], [92, 92], [-44, 160], [50, 152]].forEach(([sx, sy], idx) => {
        g.fill(star5(sx, sy, 8 + (idx % 2) * 3, idx * 0.3));
      });
    } else if (cut === 'mermaid_tail') {
      // Shimmering mermaid tail covering legs down to flared translucent caudal fin
      const fin = new Path2D();
      fin.moveTo(-44, 342);
      fin.bezierCurveTo(-136, 358, -162, 434, -124, 466);
      fin.quadraticCurveTo(-56, 444, 0, 396);
      fin.quadraticCurveTo(56, 444, 124, 466);
      fin.bezierCurveTo(162, 434, 136, 358, 44, 342);
      fin.closePath();
      paper(g, fin, {
        fill: bp.accentColor,
        border: 12,
        lw: 3.4,
        tex: (gg) => applyTexture(gg, 'satin', -160, 336, 320, 140, { ...texD, base: bp.accentColor }),
      });
      // Fin ray lines
      g.strokeStyle = 'rgba(255,255,255,.65)';
      g.lineWidth = 3;
      [-86, -48, 48, 86].forEach((fx) => {
        g.beginPath();
        g.moveTo(0, 358);
        g.quadraticCurveTo(fx * 0.65, 405, fx, 448);
        g.stroke();
      });

      const tail = new Path2D();
      tail.moveTo(-88, 2);
      tail.bezierCurveTo(-108, 120, -78, 246, -46, 352);
      tail.quadraticCurveTo(0, 368, 46, 352);
      tail.bezierCurveTo(78, 246, 108, 120, 88, 2);
      tail.quadraticCurveTo(0, 20, -88, 2);
      tail.closePath();
      paper(g, tail, {
        fill: bp.baseColor,
        border: 13,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'mermaid_scales' : bp.texture, -120, 0, 240, 370, texD),
      });

      // Scalloped pearl waist peplum fins
      const pep = new Path2D();
      pep.moveTo(-90, 2);
      scallop(pep, -90, 90, 34, 24, false);
      pep.lineTo(90, 2);
      pep.closePath();
      paper(g, pep, { fill: bp.trimColor, border: 6, shadow: false, lw: 2.5 });
    } else if (cut === 'sarong') {
      const p = new Path2D();
      p.moveTo(-86, 4);
      p.bezierCurveTo(-130, 86, -142, 168, -138, 224);
      p.quadraticCurveTo(-20, 206, 134, 248);
      p.bezierCurveTo(148, 174, 132, 86, 86, 4);
      p.quadraticCurveTo(0, 18, -86, 4);
      p.closePath();
      paper(g, p, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -155, 0, 310, 260, texD),
      });
      const fold = new Path2D();
      fold.moveTo(-84, 8);
      fold.quadraticCurveTo(12, 84, 122, 232);
      fold.lineTo(132, 244);
      fold.quadraticCurveTo(22, 74, -70, 6);
      fold.closePath();
      paper(g, fold, { fill: bp.trimColor, border: 0, shadow: false, lw: 2.5 });
      if (bp.trim === 'fringe' || bp.trim === 'scallop') {
        laceTrim(g, -134, 126, 224, 12, bp.trimColor);
      }
      bow(g, -68, 8, 17, bp.accentColor, -14);
    } else if (cut === 'shorts' || cut === 'beach_shorts') {
      const len = cut === 'beach_shorts' ? 114 : 128;
      const p = new Path2D();
      p.moveTo(-84, 4);
      p.bezierCurveTo(-96, 56, -96, len - 22, -92, len);
      if (cut === 'beach_shorts') {
        p.quadraticCurveTo(-52, len + 10, -14, len - 4);
      } else {
        scallop(p, -92, -14, len, 12, false);
      }
      p.lineTo(-10, 82);
      p.quadraticCurveTo(0, 74, 10, 82);
      p.lineTo(14, len - (cut === 'beach_shorts' ? 4 : 0));
      if (cut === 'beach_shorts') {
        p.quadraticCurveTo(52, len + 10, 92, len);
      } else {
        scallop(p, 14, 92, len, 12, false);
      }
      p.bezierCurveTo(96, len - 22, 96, 56, 84, 4);
      p.quadraticCurveTo(0, 18, -84, 4);
      p.closePath();
      paper(g, p, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -104, -10, 208, 160, texD),
      });
      if (cut === 'beach_shorts') {
        [-1, 1].forEach((s) => {
          const cuff = new Path2D();
          rr(cuff, s < 0 ? -94 : 12, len - 14, 82, 18, 8);
          paper(g, cuff, { fill: bp.trimColor, border: 5, shadow: false, lw: 2.4 });
        });
        bow(g, 0, 14, 14, bp.accentColor, 0);
      } else {
        [-54, 54].forEach((x) => {
          g.fillStyle = bp.accentColor;
          g.beginPath();
          g.arc(x, 16, 9, 0, TAU);
          g.fill();
          g.strokeStyle = 'rgba(150,100,30,.6)';
          g.lineWidth = 2.4;
          g.stroke();
        });
      }
    } else {
      paper(g, hipPath(), {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -100, -24, 200, 150, texD),
      });
      if (bp.motif === 'flake') flake(g, 0, 52, 13, bp.patternColor, 0.4);
      if (bp.motif === 'hearts') {
        g.fillStyle = bp.accentColor;
        g.fill(heart(0, 50, 13));
      }
      if (bp.motif === 'stars') {
        g.fillStyle = bp.accentColor;
        g.fill(star5(0, 50, 14, 0.2));
      }
    }

    const wb = new Path2D();
    rr(wb, -86, -20, 172, 30, 13);
    paper(g, wb, { fill: bp.darkColor, border: 9, shadow: false, lw: 3 });
    stitchRR(g, -80, -14, 160, 18, 8, 'rgba(255,245,230,.5)');

    if (bp.belt) {
      const buckle = new Path2D();
      rr(buckle, -18, -22, 36, 34, 8);
      paper(g, buckle, { fill: bp.accentColor, border: 5, shadow: false, lw: 2.4 });
    }
    if (bp.motif === 'bow' && cut !== 'sarong' && cut !== 'beach_shorts') {
      bow(g, 0, 4, 19, bp.accentColor, 0);
    }
  });

  let legPart: SpriteObj | null = null;
  if (isPants) {
    const wide = cut === 'wide_pants';
    legPart = spr(160, 420, 80, 20, (g) => {
      paper(g, pantLeg(wide), {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -55, 20, 110, 320, texD),
      });
      const c = new Path2D();
      rr(c, wide ? -46 : -30, 298, wide ? 84 : 56, 28, 11);
      paper(g, c, { fill: bp.darkColor, border: 0, shadow: false, lw: 3 });
      stitchRR(g, wide ? -40 : -25, 302, wide ? 72 : 46, 20, 8, 'rgba(255,250,240,.5)');
      if (bp.trim === 'fur') fur(g, wide ? -42 : -26, wide ? 34 : 24, 316, 14, bp.trimColor);
      if (bp.motif === 'flake') {
        flake(g, -4, 140, 13, bp.patternColor, 0.3);
        flake(g, 4, 230, 11, bp.patternColor, 0.7);
      }
      if (bp.motif === 'hearts') {
        g.fillStyle = bp.accentColor;
        g.fill(heart(-2, 150, 11));
      }
      stitch(g, [[-26, 44], [-30, 180], [-26, 294]], 'rgba(255,250,240,.4)');
    });
  }

  let straps: SpriteObj | null = null;
  if (cut === 'overall') {
    straps = spr(280, 400, 140, 350, (g) => {
      const bib = new Path2D();
      rr(bib, -62, -176, 124, 172, 12);
      paper(g, bib, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -70, -180, 140, 180, texD),
      });
      stitchRR(g, -56, -170, 112, 160, 10, 'rgba(240,246,255,.7)');
      const pk = new Path2D();
      rr(pk, -30, -132, 60, 54, 8);
      paper(g, pk, { fill: bp.darkColor, border: 0, shadow: false, lw: 2.6 });
      g.fillStyle = bp.accentColor;
      g.fill(heart(0, -104, 12));
      [-1, 1].forEach((s) => {
        g.save();
        g.translate(s * 54, -192);
        g.rotate(s * 4 * RAD);
        const p = new Path2D();
        rr(p, -13, -134, 26, 152, 10);
        paper(g, p, { fill: bp.darkColor, border: 8, shadow: false, lw: 3 });
        g.restore();
        g.fillStyle = bp.accentColor;
        g.beginPath();
        g.arc(s * 52, -172, 9, 0, TAU);
        g.fill();
      });
    });
  }

  const fly = spr(580, 780, 290, 330, (g) => {
    if (legPart) {
      ds(g, legPart, -32, 43);
      ds(g, legPart, 32, 43, { mirror: true });
    }
    ds(g, main, 0, 0);
    if (straps) ds(g, straps, 0, 0);
    tab(g, -195, 80, 180);
    tab(g, 195, 80, 0);
  });

  return {
    id: bp.id,
    name: bp.name,
    main,
    straps,
    legPart,
    fly,
    isAi: bp.isAi,
    blueprint: bp,
  };
}

export function buildShoeFromBlueprint(bp: GarmentBlueprint): ShoeSprite {
  const texD = texOptsFromBlueprint(bp);
  const cut = bp.cut;

  const boot = spr(200, 340, 100, 190, (g) => {
    if (cut === 'slipper') {
      [-1, 1].forEach((s) => {
        g.save();
        g.translate(s * 18 - 6, -64);
        g.rotate(s * 12 * RAD);
        paper(g, ell(0, -24, 15, 34), { fill: bp.baseColor, border: 9, shadow: false, lw: 3 });
        g.fillStyle = bp.accentColor;
        g.fill(ell(0, -24, 7, 22));
        g.restore();
      });
      paper(g, ell(-6, 22, 56, 46), { fill: bp.baseColor });
      const bc = new Path2D();
      rr(bc, -40, -42, 80, 32, 15);
      paper(g, bc, { fill: bp.trimColor, border: 8, shadow: false, lw: 3 });
      fur(g, -36, 36, -40, 12, bp.trimColor);
      paper(g, ell(-6, 60, 52, 14), { fill: bp.trimColor, border: 7, shadow: false, lw: 3 });
      g.fillStyle = '#4a2c16';
      g.beginPath();
      g.arc(-26, 10, 5, 0, TAU);
      g.fill();
      g.beginPath();
      g.arc(6, 10, 5, 0, TAU);
      g.fill();
      g.fillStyle = bp.accentColor;
      g.fill(heart(-10, 26, 7));
      return;
    }

    if (cut === 'sandal' || cut === 'flippers') {
      if (cut === 'flippers') {
        const fin = new Path2D();
        fin.moveTo(-36, 36);
        fin.bezierCurveTo(-68, 56, -72, 94, -56, 104);
        scallop(fin, -56, 56, 102, 16, false);
        fin.bezierCurveTo(70, 92, 62, 54, 34, 36);
        fin.closePath();
        paper(g, fin, {
          fill: bp.baseColor,
          border: 9,
          lw: 3,
          tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'mermaid_scales' : bp.texture, -75, 32, 150, 82, texD),
        });
      }
      const sole = new Path2D();
      rr(sole, -54, 54, 104, 18, 9);
      paper(g, sole, { fill: bp.darkColor, border: 8, shadow: true, lw: 3 });
      const insole = new Path2D();
      rr(insole, -48, 52, 92, 9, 5);
      paper(g, insole, { fill: cut === 'flippers' ? bp.trimColor : '#e6c38d', border: 0, shadow: false, lw: 2 });

      const ankle = new Path2D();
      rr(ankle, -28, 2, 56, 15, 7);
      paper(g, ankle, { fill: bp.baseColor, border: 6, shadow: false, lw: 2.5 });

      const cross1 = new Path2D();
      cross1.moveTo(-40, 44);
      cross1.quadraticCurveTo(-10, 18, 26, 48);
      cross1.lineTo(14, 56);
      cross1.quadraticCurveTo(-12, 34, -34, 54);
      cross1.closePath();
      paper(g, cross1, { fill: bp.baseColor, border: 5, shadow: false, lw: 2.5 });

      const cross2 = new Path2D();
      cross2.moveTo(-20, 48);
      cross2.quadraticCurveTo(10, 18, 36, 46);
      cross2.lineTo(28, 55);
      cross2.quadraticCurveTo(8, 34, -10, 56);
      cross2.closePath();
      paper(g, cross2, { fill: bp.trimColor, border: 5, shadow: false, lw: 2.5 });

      if (bp.motif === 'bow') {
        bow(g, -6, 36, 13, bp.accentColor, 0);
      } else if (cut === 'flippers') {
        g.fillStyle = bp.accentColor;
        g.fill(star5(-6, 40, 11, 0.2));
      } else {
        sprigs(g, -18, 24, 24, 24, 9, 2, bp.accentColor, '#649e58');
      }
      return;
    }

    if (cut === 'heel') {
      const heelBlock = new Path2D();
      rr(heelBlock, 14, 48, 22, 34, 6);
      paper(g, heelBlock, { fill: bp.darkColor, border: 7, shadow: false, lw: 2.8 });

      const shoeBody = new Path2D();
      shoeBody.moveTo(-54, 48);
      shoeBody.bezierCurveTo(-56, 18, -14, 16, 16, 26);
      shoeBody.bezierCurveTo(32, 16, 40, 26, 38, 52);
      shoeBody.quadraticCurveTo(0, 66, -54, 56);
      shoeBody.closePath();
      paper(g, shoeBody, {
        fill: bp.baseColor,
        border: 10,
        lw: 3.2,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'satin' : bp.texture, -58, 12, 100, 62, texD),
      });

      const strap = new Path2D();
      rr(strap, -26, -2, 54, 14, 7);
      paper(g, strap, { fill: bp.darkColor, border: 5, shadow: false, lw: 2.4 });

      if (bp.gloss || bp.texture === 'satin' || bp.texture === 'sequin') {
        g.fillStyle = 'rgba(255,255,255,.45)';
        g.beginPath();
        g.ellipse(-28, 36, 14, 5, -0.25, 0, TAU);
        g.fill();
      }
      if (bp.motif === 'bow') bow(g, -16, 28, 12, bp.accentColor, 0);
      else {
        g.fillStyle = bp.accentColor;
        g.fill(star5(-16, 32, 9, 0.2));
      }
      return;
    }

    if (cut === 'mary_jane') {
      const sock = new Path2D();
      rr(sock, -32, -108, 64, 150, 16);
      paper(g, sock, {
        fill: bp.trimColor,
        border: 9,
        lw: 3,
        tex: (gg) => applyTexture(gg, 'rib', -36, -110, 72, 155, texD),
      });
      if (bp.trim === 'lace') laceTrim(g, -28, 28, -106, 9, bp.trimColor);
      const shoeBody = ell(-8, 42, 48, 29);
      paper(g, shoeBody, { fill: bp.baseColor, border: 11, lw: 3.4 });
      const strap = new Path2D();
      rr(strap, -34, 14, 64, 16, 8);
      paper(g, strap, { fill: bp.darkColor, border: 5, shadow: false, lw: 2.5 });
      const sol = new Path2D();
      rr(sol, -52, 58, 102, 16, 8);
      paper(g, sol, { fill: bp.darkColor, border: 7, shadow: false, lw: 3 });
      bow(g, -10, 22, 13, bp.accentColor, 0);
      return;
    }

    const isChunkyBoot = cut === 'space_boot' || cut === 'cyber_boot';
    const sh = cut === 'ankle_boot' || cut === 'sneaker' ? 98 : cut === 'rain_boot' || cut === 'space_boot' ? 136 : 144;
    const shaft = new Path2D();
    rr(shaft, -36, -sh + 24, 72, sh, 18);
    const toe = ell(-8, 44, 46, 27);
    paper(g, shaft, {
      fill: bp.baseColor,
      line: 'rgba(120,100,80,.55)',
      tex: (gg) => applyTexture(gg, cut === 'rain_boot' && bp.texture === 'plain' ? 'waterproof' : bp.texture, -42, -sh + 20, 84, sh + 10, texD),
    });
    paper(g, toe, { fill: bp.darkColor, border: 11, line: 'rgba(120,100,80,.55)' });
    const sol = new Path2D();
    rr(sol, -52, 56, 104, isChunkyBoot ? 24 : 17, 8);
    paper(g, sol, { fill: bp.accentColor, border: 7, shadow: false, lw: 3 });

    if (cut === 'rain_boot' || cut === 'space_boot') {
      const collarBand = new Path2D();
      rr(collarBand, -39, -sh + 18, 78, 22, 11);
      paper(g, collarBand, { fill: bp.trimColor, border: 6, shadow: false, lw: 2.5 });
      if (cut === 'rain_boot') {
        const loopTab = new Path2D();
        rr(loopTab, 22, -sh + 6, 14, 18, 6);
        paper(g, loopTab, { fill: bp.accentColor, border: 4, shadow: false, lw: 2 });
      } else {
        // Space boot striped bands
        const band = new Path2D();
        rr(band, -36, -24, 72, 14, 6);
        paper(g, band, { fill: bp.accentColor, border: 3, shadow: false, lw: 2 });
      }
    } else if (cut === 'steampunk_boot') {
      [-58, -22].forEach((by) => {
        const strap = new Path2D();
        rr(strap, -38, by, 76, 14, 5);
        paper(g, strap, { fill: bp.darkColor, border: 4, shadow: false, lw: 2 });
        const bk = new Path2D();
        rr(bk, -10, by - 2, 20, 18, 4);
        paper(g, bk, { fill: bp.accentColor, border: 3, shadow: false, lw: 1.8 });
      });
    } else if (cut === 'cyber_boot') {
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(-28, -sh + 38);
      g.lineTo(28, -sh + 38);
      g.moveTo(-28, 8);
      g.lineTo(28, 8);
      g.stroke();
    } else {
      stitchRR(g, -30, -sh + 32, 60, sh - 16, 14, 'rgba(255,245,230,.45)');
    }

    if (bp.gloss || cut === 'rain_boot' || cut === 'cyber_boot') {
      g.save();
      g.clip(shaft);
      g.fillStyle = 'rgba(255,255,255,.38)';
      const gl = new Path2D();
      rr(gl, -26, -sh + 34, 12, sh - 20, 6);
      g.fill(gl);
      g.restore();
    }

    if (bp.motif === 'laces' || cut === 'sneaker' || cut === 'skate' || cut === 'steampunk_boot') {
      const y0 = -sh + 46;
      const rows = cut === 'ankle_boot' || cut === 'sneaker' ? 2 : 3;
      g.strokeStyle = bp.trimColor;
      g.lineWidth = 4;
      g.lineCap = 'round';
      for (let i = 0; i < rows; i++) {
        const y = y0 + i * 28;
        g.beginPath();
        g.moveTo(-22, y);
        g.lineTo(22, y + 26);
        g.moveTo(22, y);
        g.lineTo(-22, y + 26);
        g.stroke();
      }
    }

    if (bp.trim === 'fur') fur(g, -36, 36, -sh + 24, 16, bp.trimColor);
    if (bp.motif === 'bow') bow(g, 0, -52, 18, bp.accentColor, 0);
    if (bp.motif === 'flake') flake(g, -6, 20, 13, bp.trimColor, 0.4);
    if (bp.motif === 'hearts') {
      g.fillStyle = bp.accentColor;
      g.fill(heart(0, -26, 14));
    }
    if (bp.motif === 'stars') {
      g.fillStyle = bp.accentColor;
      g.fill(star5(18, -48, 13, 0.2));
    }

    if (cut === 'skate') {
      [-32, 24].forEach((x) => {
        const q = new Path2D();
        rr(q, x, 70, 13, 22, 4);
        paper(g, q, { fill: '#b9c6d2', border: 5, shadow: false, lw: 2.4 });
      });
      const bl = new Path2D();
      rr(bl, -58, 88, 116, 13, 6);
      paper(g, bl, { fill: '#dfe8ef', border: 6, shadow: false, lw: 2.6, line: 'rgba(90,110,130,.6)' });
    }
  });

  const fly = spr(210, 380, 105, 235, (g) => {
    ds(g, boot, 0, 0);
    tab(g, 0, -172, -90);
  });

  return {
    id: bp.id,
    name: bp.name,
    boot,
    fly,
    isAi: bp.isAi,
    blueprint: bp,
  };
}

export function buildAccFromBlueprint(bp: GarmentBlueprint): AccSprite {
  const texD = texOptsFromBlueprint(bp);
  const cut = bp.cut;

  if (cut === 'scarf') {
    const main = spr(340, 360, 170, 60, (g) => {
      const band = new Path2D();
      rr(band, -104, -28, 208, 64, 30);
      paper(g, band, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -108, -30, 216, 68, texD),
      });
      stitch(g, [[-96, -16], [0, -6], [96, -16]], 'rgba(255,245,235,.55)');
      const tail = new Path2D();
      rr(tail, -74, 36, 52, 168, 16);
      paper(g, tail, {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -76, 34, 56, 172, texD),
      });
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 6;
      g.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        g.moveTo(-66 + i * 12, 202);
        g.lineTo(-66 + i * 12, 226);
        g.stroke();
      }
      paper(g, ell(-46, 36, 32, 20), { fill: bp.darkColor, border: 7, shadow: false, lw: 3 });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'scarf',
      main,
      anchor: [540, 806],
      head: false,
      fly: spr(360, 460, 180, 130, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -62, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'mittens') {
    const main = spr(140, 160, 70, 50, (g) => {
      paper(g, ell(-27, 6, 13, 17), { fill: bp.baseColor, border: 9, shadow: false, lw: 3 });
      paper(g, ell(0, 14, 32, 38), {
        fill: bp.baseColor,
        tex: (gg) => applyTexture(gg, bp.texture, -36, -30, 72, 90, texD),
      });
      const c = new Path2D();
      rr(c, -30, -36, 60, 26, 12);
      paper(g, c, { fill: bp.trimColor, border: 8, shadow: false, lw: 3 });
      flake(g, 0, 18, 13, bp.accentColor, 0.3);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'mittens',
      main,
      anchor: [540, 1063],
      head: false,
      fly: spr(420, 220, 210, 90, (g) => {
        ds(g, main, -134, 0);
        ds(g, main, 134, 0, { mirror: true });
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'muffs') {
    const main = spr(660, 420, 330, 300, (g) => {
      const band = new Path2D();
      band.ellipse(0, 10, 240, 252, 0, Math.PI * 1.06, Math.PI * 1.94, false);
      g.save();
      g.lineCap = 'round';
      g.shadowColor = 'rgba(96,62,38,.18)';
      g.shadowBlur = 8;
      g.shadowOffsetY = 6;
      g.strokeStyle = '#fffdf4';
      g.lineWidth = 30;
      g.stroke(band);
      g.shadowColor = 'transparent';
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 17;
      g.stroke(band);
      g.restore();
      [-1, 1].forEach((s) => {
        const x = s * 242;
        const y = 14;
        const r = rng(s > 0 ? 14 : 15);
        g.save();
        g.shadowColor = 'rgba(96,62,38,.2)';
        g.shadowBlur = 10;
        g.shadowOffsetY = 7;
        for (let i = 0; i < 8; i++) {
          g.fillStyle = i % 2 === 0 ? bp.trimColor : bp.baseColor;
          g.beginPath();
          g.arc(x + (r() * 2 - 1) * 26, y + (r() * 2 - 1) * 26, 30, 0, TAU);
          g.fill();
        }
        g.restore();
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'muffs',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(680, 460, 340, 335, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -288, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'sunglasses') {
    const main = spr(520, 220, 260, 110, (g) => {
      // Arms peeking slightly at temple edges
      g.strokeStyle = bp.baseColor;
      g.lineWidth = 14;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(-186, 12);
      g.lineTo(-228, 2);
      g.moveTo(186, 12);
      g.lineTo(228, 2);
      g.stroke();

      // Bridge
      const bridge = new Path2D();
      rr(bridge, -30, 12, 60, 16, 8);
      paper(g, bridge, { fill: bp.baseColor, border: 8, shadow: false, lw: 3 });

      // Retro rounded frames centered on eyes (±92, 28)
      [-1, 1].forEach((s) => {
        const cx = s * 92;
        const cy = 28;
        const frame = new Path2D();
        rr(frame, cx - 72, cy - 48, 144, 96, 36);
        paper(g, frame, { fill: bp.baseColor, border: 10, lw: 3.5 });

        const lens = new Path2D();
        rr(lens, cx - 56, cy - 34, 112, 68, 26);
        const lg = g.createLinearGradient(cx, cy - 34, cx, cy + 34);
        lg.addColorStop(0, bp.darkColor || '#382a34');
        lg.addColorStop(1, bp.accentColor || '#684e70');
        g.fillStyle = lg;
        g.fill(lens);

        g.save();
        g.clip(lens);
        g.strokeStyle = 'rgba(255,255,255,.45)';
        g.lineWidth = 12;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx - 34, cy - 22);
        g.lineTo(cx - 4, cy - 22);
        g.moveTo(cx - 42, cy - 6);
        g.lineTo(cx - 24, cy - 6);
        g.stroke();
        g.restore();
      });

      if (bp.motif === 'hearts') {
        g.fillStyle = bp.trimColor;
        g.fill(heart(-150, -14, 10));
        g.fill(heart(150, -14, 10));
      } else {
        g.fillStyle = bp.trimColor;
        g.fill(star5(-150, -14, 10, 0.2));
        g.fill(star5(150, -14, 10, 0.2));
      }
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'sunglasses',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(540, 260, 270, 120, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -48, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'sun_hat') {
    const main = spr(840, 540, 420, 420, (g) => {
      // Wide straw / summer brim
      const brim = ell(0, -84, 344, 86);
      paper(g, brim, {
        fill: bp.baseColor,
        border: 15,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'knit' : bp.texture, -350, -175, 700, 180, texD),
      });
      stitch(g, [[-310, -84], [0, -16], [310, -84]], 'rgba(180,130,60,.45)');

      // Crown dome
      const crown = new Path2D();
      crown.moveTo(-190, -104);
      crown.bezierCurveTo(-198, -242, -110, -296, 0, -298);
      crown.bezierCurveTo(110, -296, 198, -242, 190, -104);
      crown.quadraticCurveTo(0, -76, -190, -104);
      crown.closePath();
      paper(g, crown, {
        fill: bp.baseColor,
        border: 14,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'knit' : bp.texture, -200, -300, 400, 220, texD),
      });

      // Ribbon band + big summer bow or flowers
      const ribBand = new Path2D();
      ribBand.moveTo(-190, -118);
      ribBand.quadraticCurveTo(0, -88, 190, -118);
      ribBand.lineTo(192, -88);
      ribBand.quadraticCurveTo(0, -58, -192, -88);
      ribBand.closePath();
      paper(g, ribBand, { fill: bp.accentColor, border: 7, shadow: false, lw: 2.8 });
      bow(g, -152, -96, 26, bp.trimColor, -14);
      sprigs(g, 90, -130, 80, 40, 10, 2, bp.trimColor, '#649e58');
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(860, 580, 430, 440, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -340, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'umbrella') {
    const main = spr(880, 960, 560, 580, (g) => {
      // Positioned so handle sits near left hand (x ~ -130, y ~ 320 relative to anchor [540, 740])
      // while canopy arches cleanly overhead & left (-460..-10, y: -520..-330)
      g.save();
      g.translate(-170, -18);
      g.rotate(-14 * RAD);

      // Shaft
      g.strokeStyle = '#fffdf6';
      g.lineWidth = 22;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(0, -490);
      g.lineTo(0, 310);
      g.stroke();

      g.strokeStyle = bp.darkColor || '#6b4325';
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(0, -490);
      g.lineTo(0, 310);
      g.stroke();

      // J-hook handle at bottom
      const hook = new Path2D();
      hook.arc(-26, 310, 26, 0, Math.PI, false);
      g.strokeStyle = '#fffdf6';
      g.lineWidth = 22;
      g.stroke(hook);
      g.strokeStyle = bp.accentColor || '#8a5f3c';
      g.lineWidth = 12;
      g.stroke(hook);

      // Canopy
      const canopy = new Path2D();
      canopy.moveTo(-250, -304);
      canopy.bezierCurveTo(-240, -458, -110, -478, 0, -478);
      canopy.bezierCurveTo(110, -478, 240, -458, 250, -304);
      scallop(canopy, 250, -250, -304, 42, false);
      canopy.closePath();
      paper(g, canopy, {
        fill: bp.baseColor,
        border: 15,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'waterproof' : bp.texture, -260, -485, 520, 200, texD),
      });

      // Alternating panel stripes & ribs
      g.save();
      g.clip(canopy);
      const panelL = new Path2D();
      panelL.moveTo(0, -478);
      panelL.quadraticCurveTo(-86, -420, -104, -296);
      panelL.lineTo(0, -296);
      panelL.closePath();
      g.fillStyle = bp.trimColor;
      g.globalAlpha = 0.7;
      g.fill(panelL);

      const panelR = new Path2D();
      panelR.moveTo(0, -478);
      panelR.quadraticCurveTo(86, -420, 104, -296);
      panelR.lineTo(0, -296);
      panelR.closePath();
      g.fillStyle = bp.accentColor;
      g.fill(panelR);
      g.restore();

      // Ribs highlight
      g.strokeStyle = 'rgba(255,253,246,.75)';
      g.lineWidth = 4;
      [-104, 0, 104].forEach((rx) => {
        g.beginPath();
        g.moveTo(0, -478);
        g.quadraticCurveTo(rx * 0.85, -420, rx, -304);
        g.stroke();
      });

      // Top finial tip
      const tip = new Path2D();
      rr(tip, -9, -510, 18, 34, 8);
      paper(g, tip, { fill: bp.accentColor, border: 6, shadow: false, lw: 2.5 });
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'umbrella',
      main,
      anchor: [540, 740],
      head: false,
      fly: spr(740, 820, 440, 500, (g) => {
        ds(g, main, 0, 0, { scale: 0.78 });
        tab(g, -130, -410, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'crown') {
    const main = spr(520, 320, 260, 280, (g) => {
      const cr = new Path2D();
      cr.moveTo(-132, -162);
      cr.lineTo(-148, -268);
      cr.lineTo(-68, -214);
      cr.lineTo(0, -296);
      cr.lineTo(68, -214);
      cr.lineTo(148, -268);
      cr.lineTo(132, -162);
      cr.quadraticCurveTo(0, -142, -132, -162);
      cr.closePath();
      paper(g, cr, {
        fill: bp.baseColor,
        border: 12,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'satin' : bp.texture, -160, -305, 320, 165, texD),
      });

      // Base rim & jewels
      const rim = new Path2D();
      rr(rim, -132, -172, 264, 24, 11);
      paper(g, rim, { fill: bp.darkColor, border: 6, shadow: false, lw: 2.5 });

      [[-148, -270, 12], [0, -298, 15], [148, -270, 12]].forEach(([gx, gy, gr]) => {
        g.fillStyle = bp.accentColor;
        g.beginPath();
        g.arc(gx, gy, gr, 0, TAU);
        g.fill();
        g.strokeStyle = '#fffdf6';
        g.lineWidth = 3;
        g.stroke();
      });
      g.fillStyle = bp.trimColor;
      g.fill(heart(0, -196, 14));
      g.fill(star5(-74, -184, 11, 0.2));
      g.fill(star5(74, -184, 11, 0.2));
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'crown',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(540, 360, 270, 310, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -325, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'flower_crown') {
    const main = spr(660, 380, 330, 300, (g) => {
      const band = new Path2D();
      band.moveTo(-210, -144);
      band.quadraticCurveTo(0, -226, 210, -144);
      band.lineTo(210, -124);
      band.quadraticCurveTo(0, -206, -210, -124);
      band.closePath();
      paper(g, band, { fill: '#649e58', border: 8, shadow: true, lw: 3 });

      sprigs(g, -200, -215, 400, 95, 11, 5, bp.baseColor, bp.accentColor);
      [[-160, -162], [-80, -192], [0, -204], [80, -192], [160, -162]].forEach(([fx, fy], idx) => {
        const col = idx % 2 === 0 ? bp.baseColor : bp.trimColor;
        for (let p = 0; p < 5; p++) {
          const a = (p / 5) * TAU;
          g.fillStyle = col;
          g.beginPath();
          g.arc(fx + Math.cos(a) * 14, fy + Math.sin(a) * 14, 11, 0, TAU);
          g.fill();
        }
        g.fillStyle = bp.accentColor;
        g.beginPath();
        g.arc(fx, fy, 8, 0, TAU);
        g.fill();
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'flower_crown',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(680, 420, 340, 330, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -260, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'goggles') {
    const main = spr(700, 380, 350, 260, (g) => {
      const strap = new Path2D();
      strap.moveTo(-252, -118);
      strap.quadraticCurveTo(0, -178, 252, -118);
      strap.lineTo(252, -68);
      strap.quadraticCurveTo(0, -128, -252, -68);
      strap.closePath();
      paper(g, strap, { fill: bp.baseColor, border: 9, lw: 3 });
      const lens = new Path2D();
      rr(lens, -176, -178, 352, 122, 54);
      paper(g, lens, { fill: bp.accentColor, border: 14, lw: 4, line: 'rgba(60,100,130,.6)' });
      fur(g, -158, 158, -58, 14, bp.trimColor);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'goggles',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(720, 420, 360, 290, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -224, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'painter_palette') {
    const main = spr(320, 320, 160, 160, (g) => {
      g.save();
      g.translate(0, 6);
      g.rotate(-14 * RAD);

      // Wooden painter palette silhouette
      const pal = new Path2D();
      pal.moveTo(-88, -12);
      pal.bezierCurveTo(-98, -76, -10, -108, 62, -78);
      pal.bezierCurveTo(116, -54, 118, 22, 68, 68);
      pal.bezierCurveTo(28, 104, -36, 98, -68, 66);
      pal.bezierCurveTo(-92, 42, -32, 32, -32, 6);
      pal.bezierCurveTo(-32, -14, -78, 14, -88, -12);
      pal.closePath();
      paper(g, pal, {
        fill: bp.baseColor || '#d6a46b',
        border: 12,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'oil_paint' : bp.texture, -110, -110, 230, 220, texD),
      });

      // Thumb hole
      g.fillStyle = '#fff8ec';
      g.beginPath();
      g.ellipse(-54, 34, 16, 13, 0.25, 0, TAU);
      g.fill();
      g.strokeStyle = 'rgba(120,80,45,.55)';
      g.lineWidth = 3;
      g.stroke();

      // Thick glossy oil-paint globs around palette rim
      const globs: [number, number, string][] = [
        [-44, -52, '#d9484f'],
        [4, -64, '#3867b4'],
        [52, -44, '#eda73f'],
        [68, 6, '#3e7d5a'],
        [30, 48, '#f48fb1'],
      ];
      globs.forEach(([gx, gy, gcol]) => {
        g.fillStyle = 'rgba(40,20,10,.22)';
        g.beginPath();
        g.ellipse(gx + 2, gy + 3, 17, 13, 0.3, 0, TAU);
        g.fill();
        g.fillStyle = gcol;
        g.beginPath();
        g.ellipse(gx, gy, 16, 12, 0.25, 0, TAU);
        g.fill();
        g.strokeStyle = 'rgba(255,252,240,.65)';
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(gx - 4, gy - 3, 6, Math.PI * 1.0, Math.PI * 1.7);
        g.stroke();
      });

      // Crossed artist paintbrush
      g.save();
      g.translate(-4, 2);
      g.rotate(34 * RAD);
      const handle = new Path2D();
      rr(handle, -7, -112, 14, 194, 6);
      paper(g, handle, { fill: '#7c4c29', border: 7, shadow: false, lw: 2.6 });
      const ferrule = new Path2D();
      rr(ferrule, -8, -124, 16, 20, 3);
      paper(g, ferrule, { fill: '#e5ecf2', border: 4, shadow: false, lw: 2 });
      const bristles = new Path2D();
      bristles.moveTo(-9, -124);
      bristles.bezierCurveTo(-12, -148, 0, -162, 10, -144);
      bristles.lineTo(9, -124);
      bristles.closePath();
      paper(g, bristles, { fill: bp.accentColor || '#3867b4', border: 5, shadow: false, lw: 2.2 });
      g.restore();

      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'painter_palette',
      main,
      anchor: [705, 995],
      head: false,
      fly: spr(340, 360, 170, 185, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -155, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'beret' || cut === 'artist_beret') {
    const isArtist = cut === 'artist_beret';
    const main = spr(700, 520, 350, 400, (g) => {
      g.save();
      g.translate(18, -196);
      g.rotate(10 * RAD);
      const body = new Path2D();
      body.moveTo(-250, 42);
      body.bezierCurveTo(-285, -75, -140, -145, 10, -140);
      body.bezierCurveTo(175, -135, 275, -50, 240, 45);
      body.quadraticCurveTo(0, 12, -250, 42);
      body.closePath();
      paper(g, body, {
        fill: bp.baseColor,
        border: 14,
        tex: (gg) => applyTexture(gg, isArtist && bp.texture === 'plain' ? 'oil_paint' : bp.texture, -290, -150, 580, 210, texD),
      });
      const stem = new Path2D();
      rr(stem, -8, -162, 16, 28, 6);
      paper(g, stem, { fill: bp.darkColor, border: 6, shadow: false, lw: 2.4 });
      if (isArtist) {
        // Paint splatters + tucked miniature paintbrush on beret band
        [
          [-120, -24, 15, '#eda73f'],
          [110, -40, 13, '#f48fb1'],
          [14, -76, 12, '#7fb6d9'],
        ].forEach(([sx, sy, sr, scol]) => {
          g.fillStyle = String(scol);
          g.beginPath();
          g.ellipse(Number(sx), Number(sy), Number(sr), Number(sr) * 0.62, 0.3, 0, TAU);
          g.fill();
        });
        g.save();
        g.translate(-156, 10);
        g.rotate(-24 * RAD);
        const brH = new Path2D();
        rr(brH, -6, -78, 12, 132, 5);
        paper(g, brH, { fill: '#9c6234', border: 5, shadow: false, lw: 2.2 });
        const brT = new Path2D();
        brT.moveTo(-8, -78);
        brT.quadraticCurveTo(0, -104, 8, -78);
        brT.closePath();
        paper(g, brT, { fill: bp.accentColor || '#d9484f', border: 4, shadow: false, lw: 2 });
        g.restore();
      } else if (bp.motif === 'bow') {
        bow(g, -140, 18, 22, bp.accentColor, -12);
      } else if (bp.motif === 'hearts') {
        g.fillStyle = bp.accentColor;
        g.fill(heart(-130, 8, 16));
      } else {
        g.fillStyle = bp.accentColor;
        g.fill(star5(-130, 8, 18, 0.2));
      }
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(720, 560, 360, 430, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -340, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'tiara') {
    const main = spr(720, 520, 360, 400, (g) => {
      const band = new Path2D();
      band.moveTo(-232, -150);
      band.quadraticCurveTo(0, -236, 232, -150);
      band.lineTo(232, -114);
      band.quadraticCurveTo(0, -200, -232, -114);
      band.closePath();
      paper(g, band, { fill: bp.baseColor, border: 9, lw: 3 });
      bow(g, 0, -210, 32, bp.accentColor, 0);
      [-1, 1].forEach((s) => {
        g.fillStyle = bp.trimColor;
        g.fill(star5(s * 96, -184, 18, 0.2));
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'antlers',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(740, 560, 370, 430, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -350, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'witch_hat' || cut === 'wizard_hat') {
    const isWizard = cut === 'wizard_hat';
    const main = spr(840, 620, 420, 490, (g) => {
      // Wide curved magic brim
      const brim = new Path2D();
      brim.ellipse(0, -142, 332, 62, -0.04, 0, TAU);
      paper(g, brim, {
        fill: bp.baseColor,
        border: 14,
        tex: (gg) =>
          applyTexture(
            gg,
            bp.texture === 'plain' ? (isWizard ? 'magic_stars' : 'halloween') : bp.texture,
            -340,
            -210,
            680,
            140,
            texD
          ),
      });

      // Crooked pointed magic cone
      const cone = new Path2D();
      cone.moveTo(-162, -148);
      cone.bezierCurveTo(-132, -264, -70, -352, 48, -450);
      cone.bezierCurveTo(106, -496, 174, -464, 152, -412);
      cone.bezierCurveTo(118, -356, 128, -260, 162, -148);
      cone.quadraticCurveTo(0, -118, -162, -148);
      cone.closePath();
      paper(g, cone, {
        fill: bp.baseColor,
        border: 14,
        tex: (gg) =>
          applyTexture(
            gg,
            bp.texture === 'plain' ? (isWizard ? 'magic_stars' : 'halloween') : bp.texture,
            -180,
            -490,
            360,
            370,
            texD
          ),
      });

      // Glowing ribbon sash & golden buckle
      const band = new Path2D();
      band.moveTo(-160, -172);
      band.quadraticCurveTo(0, -144, 160, -172);
      band.lineTo(164, -144);
      band.quadraticCurveTo(0, -116, -164, -144);
      band.closePath();
      paper(g, band, { fill: bp.accentColor, border: 6, shadow: false, lw: 2.6 });

      const buckle = new Path2D();
      rr(buckle, -28, -172, 56, 42, 8);
      paper(g, buckle, { fill: bp.trimColor || '#f7c948', border: 5, shadow: false, lw: 2.5 });
      g.fillStyle = bp.baseColor;
      g.fillRect(-13, -160, 26, 18);

      // Dangling little star from bent tip
      g.strokeStyle = bp.trimColor || '#f7c948';
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(148, -418);
      g.lineTo(162, -372);
      g.stroke();
      g.fillStyle = bp.trimColor || '#f7c948';
      g.fill(star5(162, -360, 18, 0.25));
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(860, 660, 430, 515, (g) => {
        ds(g, main, 0, 0);
        tab(g, 20, -475, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'magic_wand') {
    const main = spr(320, 420, 160, 220, (g) => {
      g.save();
      g.rotate(18 * RAD);
      const stick = new Path2D();
      rr(stick, -8, -110, 16, 240, 8);
      paper(g, stick, { fill: bp.darkColor || '#6b4325', border: 8, lw: 2.8 });
      // Swirling golden ribbon around wand
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 4;
      for (let ry = -60; ry <= 80; ry += 36) {
        g.beginPath();
        g.moveTo(-10, ry);
        g.lineTo(10, ry + 16);
        g.stroke();
      }
      // Radiant star tip
      const glow = g.createRadialGradient(0, -138, 6, 0, -138, 56);
      glow.addColorStop(0, 'rgba(255,240,140,.85)');
      glow.addColorStop(1, 'rgba(255,240,140,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(0, -138, 56, 0, TAU);
      g.fill();
      paper(g, star5(0, -138, 40, 0), { fill: bp.baseColor || '#f5c242', border: 10, lw: 3 });
      g.fillStyle = bp.trimColor;
      g.fill(spark4(0, -138, 16));
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'magic_wand',
      main,
      anchor: [705, 995],
      head: false,
      fly: spr(340, 440, 170, 230, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -180, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'mermaid_tiara') {
    const main = spr(660, 380, 330, 300, (g) => {
      const band = new Path2D();
      band.moveTo(-200, -148);
      band.quadraticCurveTo(0, -228, 200, -148);
      band.lineTo(200, -124);
      band.quadraticCurveTo(0, -204, -200, -124);
      band.closePath();
      paper(g, band, { fill: bp.accentColor, border: 8, lw: 3 });

      // Seashell spires
      [[-86, -186, 24, -0.35], [0, -216, 36, 0], [86, -186, 24, 0.35]].forEach(([sx, sy, sr, srot]) => {
        g.save();
        g.translate(sx, sy);
        g.rotate(srot);
        paper(g, ell(0, 0, sr, sr * 1.1), { fill: bp.baseColor, border: 7, shadow: false, lw: 2.6 });
        g.restore();
      });
      // Pearls & coral star
      [[-132, -166], [-46, -200], [46, -200], [132, -166]].forEach(([px, py]) => {
        paper(g, ell(px, py, 10, 10), { fill: bp.trimColor, border: 4, shadow: false, lw: 2 });
      });
      g.fillStyle = bp.accentColor;
      g.fill(star5(0, -216, 13, 0.2));
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'crown',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(680, 420, 340, 330, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -275, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'pet_seahorse') {
    const main = spr(320, 360, 160, 190, (g) => {
      // Translucent dorsal fin
      const fin = smooth([[-10, -28], [-64, -52], [-72, -10], [-56, 24], [-10, 16]]);
      paper(g, fin, { fill: bp.accentColor, border: 7, shadow: false, lw: 2.5 });
      // Curled seahorse body + tail
      const body = smooth([
        [-14, -92], [28, -92], [58, -56], [42, -14], [38, 36], [12, 84],
        [-28, 106], [-56, 86], [-42, 54], [-16, 66], [-8, 36], [-28, -8], [-26, -54],
      ]);
      paper(g, body, {
        fill: bp.baseColor,
        border: 11,
        tex: (gg) => applyTexture(gg, 'mermaid_scales', -70, -100, 140, 220, texD),
      });
      // Cute trumpet snout
      const snout = new Path2D();
      rr(snout, 28, -74, 34, 16, 8);
      paper(g, snout, { fill: bp.baseColor, border: 6, shadow: false, lw: 2.2 });
      // Crown fins
      paper(g, star5(4, -104, 18, 0.2), { fill: bp.accentColor, border: 5, shadow: false, lw: 2 });
      // Eye + cheek
      g.fillStyle = '#1b1628';
      g.beginPath();
      g.arc(24, -68, 7.5, 0, TAU);
      g.fill();
      g.fillStyle = '#fff';
      g.beginPath();
      g.arc(21, -71, 3, 0, TAU);
      g.fill();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'pet_seahorse',
      main,
      anchor: [772, 920],
      head: false,
      fly: spr(340, 380, 170, 200, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -130, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'space_helmet') {
    const main = spr(760, 660, 380, 340, (g) => {
      // Outer white/metallic space helmet shell rim
      const outer = ell(0, -10, 282, 266);
      g.save();
      g.strokeStyle = '#fffdf4';
      g.lineWidth = 28;
      g.stroke(outer);
      g.strokeStyle = bp.baseColor || '#eef4fa';
      g.lineWidth = 18;
      g.stroke(outer);
      g.strokeStyle = bp.darkColor || '#687f9c';
      g.lineWidth = 5;
      g.stroke(outer);
      g.restore();

      // Side ear comms pods + antenna
      [-1, 1].forEach((s) => {
        const pod = new Path2D();
        rr(pod, s * 268 - 22, -46, 44, 92, 18);
        paper(g, pod, { fill: bp.accentColor, border: 8, lw: 2.8 });
      });
      g.strokeStyle = bp.accentColor;
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(268, -46);
      g.lineTo(286, -158);
      g.stroke();
      g.fillStyle = '#ff4b72';
      g.beginPath();
      g.arc(286, -162, 12, 0, TAU);
      g.fill();

      // Neck collar ring
      const collar = new Path2D();
      rr(collar, -146, 224, 292, 34, 16);
      paper(g, collar, { fill: bp.accentColor, border: 8, shadow: false, lw: 2.8 });

      // Translucent glass visor dome keeping face clear
      const visor = ell(0, -10, 264, 248);
      g.save();
      const vg = g.createLinearGradient(-200, -220, 200, 180);
      vg.addColorStop(0, 'rgba(130, 232, 255, 0.28)');
      vg.addColorStop(0.5, 'rgba(255, 255, 255, 0.06)');
      vg.addColorStop(1, 'rgba(160, 190, 255, 0.22)');
      g.fillStyle = vg;
      g.fill(visor);
      // Glossy curved highlight reflection
      g.strokeStyle = 'rgba(255,255,255,0.68)';
      g.lineWidth = 14;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(0, -10, 224, Math.PI * 1.15, Math.PI * 1.45);
      g.stroke();
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(780, 700, 390, 360, (g) => {
        ds(g, main, 0, 0, { scale: 0.92 });
        tab(g, 0, -295, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'straw_hat_junina') {
    const main = spr(840, 560, 420, 430, (g) => {
      // Wide woven straw brim with frayed fringe edge
      const brim = ell(0, -92, 336, 78);
      paper(g, brim, {
        fill: bp.baseColor || '#e8c474',
        border: 14,
        tex: (gg) => applyTexture(gg, 'knit', -340, -175, 680, 170, { ...texD, base: '#e8c474', dark: '#c99b42' }),
      });
      // Cute colorful fabric patches on straw hat
      const patch1 = new Path2D();
      rr(patch1, -220, -110, 44, 34, 6);
      paper(g, patch1, { fill: '#d9484f', border: 3, shadow: false, lw: 2 });
      const patch2 = new Path2D();
      rr(patch2, 166, -104, 42, 32, 6);
      paper(g, patch2, { fill: '#3e7d5a', border: 3, shadow: false, lw: 2 });

      // Tall rustic straw crown
      const crown = new Path2D();
      crown.moveTo(-170, -108);
      crown.lineTo(-136, -276);
      crown.quadraticCurveTo(0, -296, 136, -276);
      crown.lineTo(170, -108);
      crown.quadraticCurveTo(0, -82, -170, -108);
      crown.closePath();
      paper(g, crown, {
        fill: bp.baseColor || '#e8c474',
        border: 14,
        tex: (gg) => applyTexture(gg, 'knit', -180, -300, 360, 220, { ...texD, base: '#e8c474', dark: '#c99b42' }),
      });
      // Checkered ribbon & colorful Festa Junina bow
      const band = new Path2D();
      rr(band, -162, -138, 324, 34, 10);
      paper(g, band, {
        fill: bp.accentColor || '#d9484f',
        border: 6,
        shadow: false,
        lw: 2.5,
        tex: (gg) => applyTexture(gg, 'gingham', -164, -140, 328, 38, { ...texD, base: bp.accentColor, patternColor: '#fffdf6' }),
      });
      bow(g, -132, -118, 24, '#eda73f', -16);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(860, 600, 430, 450, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -325, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'stethoscope') {
    const main = spr(320, 360, 160, 80, (g) => {
      // Draped rubber tubing around doll neck
      g.save();
      g.lineCap = 'round';
      const loop = new Path2D();
      loop.moveTo(-74, -22);
      loop.bezierCurveTo(-92, 64, -46, 134, 0, 134);
      loop.bezierCurveTo(46, 134, 92, 64, 74, -22);
      g.strokeStyle = '#fffdf4';
      g.lineWidth = 26;
      g.stroke(loop);
      g.strokeStyle = bp.baseColor || '#2e7bb3';
      g.lineWidth = 14;
      g.stroke(loop);

      // Hanging chestpiece lead
      g.strokeStyle = '#fffdf4';
      g.lineWidth = 24;
      g.beginPath();
      g.moveTo(0, 134);
      g.lineTo(18, 198);
      g.stroke();
      g.strokeStyle = bp.baseColor || '#2e7bb3';
      g.lineWidth = 12;
      g.beginPath();
      g.moveTo(0, 134);
      g.lineTo(18, 198);
      g.stroke();
      g.restore();

      paper(g, ell(20, 210, 26, 26), { fill: '#dfe8ef', border: 8, lw: 2.8 });
      paper(g, ell(20, 210, 13, 13), { fill: bp.accentColor, border: 3, shadow: false, lw: 1.8 });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'scarf',
      main,
      anchor: [540, 806],
      head: false,
      fly: spr(340, 420, 170, 110, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -56, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'chef_hat') {
    const main = spr(700, 560, 350, 440, (g) => {
      // Fluffy pleated chef's toque pouf
      const pouf = smooth([
        [-168, -172], [-228, -258], [-164, -360], [-64, -396],
        [0, -408], [64, -396], [164, -360], [228, -258], [168, -172],
      ]);
      paper(g, pouf, {
        fill: bp.baseColor || '#fffdf6',
        border: 14,
        tex: (gg) => applyTexture(gg, 'stripe', -230, -410, 460, 250, { ...texD, base: bp.baseColor || '#fffdf6', patternColor: 'rgba(190,195,210,.25)' }),
      });
      const band = new Path2D();
      rr(band, -174, -182, 348, 72, 16);
      paper(g, band, { fill: bp.trimColor || '#fffdf6', border: 12, lw: 3 });
      const stripe = new Path2D();
      rr(stripe, -170, -134, 340, 18, 6);
      paper(g, stripe, { fill: bp.accentColor || '#d9484f', border: 4, shadow: false, lw: 2 });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(720, 600, 360, 470, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -425, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'steampunk_hat') {
    const main = spr(780, 560, 390, 440, (g) => {
      const brim = ell(0, -126, 286, 52);
      paper(g, brim, { fill: bp.darkColor || '#4a2e1b', border: 13 });
      const top = new Path2D();
      top.moveTo(-168, -130);
      top.lineTo(-188, -338);
      top.quadraticCurveTo(0, -362, 188, -338);
      top.lineTo(168, -130);
      top.closePath();
      paper(g, top, {
        fill: bp.baseColor || '#6b4325',
        border: 14,
        tex: (gg) => applyTexture(gg, 'gears', -200, -370, 400, 250, texD),
      });
      const band = new Path2D();
      rr(band, -172, -168, 344, 38, 10);
      paper(g, band, { fill: bp.accentColor || '#d49a42', border: 6, shadow: false, lw: 2.5 });
      // Built-in brass aviator goggles perched on the top hat
      [-64, 64].forEach((gx) => {
        paper(g, ell(gx, -198, 46, 40), { fill: bp.accentColor || '#d49a42', border: 8, shadow: false, lw: 3 });
        paper(g, ell(gx, -198, 32, 27), { fill: '#7fd4e6', border: 4, shadow: false, lw: 2 });
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(800, 600, 400, 470, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -385, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'steampunk_goggles') {
    const main = spr(680, 360, 340, 260, (g) => {
      const strap = new Path2D();
      strap.moveTo(-244, -120);
      strap.quadraticCurveTo(0, -182, 244, -120);
      strap.lineTo(244, -76);
      strap.quadraticCurveTo(0, -138, -244, -76);
      strap.closePath();
      paper(g, strap, { fill: bp.darkColor || '#5e3920', border: 8, lw: 3 });
      // Bridge
      const br = new Path2D();
      rr(br, -34, -134, 68, 22, 10);
      paper(g, br, { fill: bp.accentColor || '#d49a42', border: 6, shadow: false, lw: 2.5 });
      [-1, 1].forEach((s) => {
        const gx = s * 88;
        paper(g, ell(gx, -124, 62, 56), { fill: bp.accentColor || '#d49a42', border: 10, lw: 3 });
        paper(g, ell(gx, -124, 42, 38), { fill: bp.baseColor || '#70d2e8', border: 5, shadow: false, lw: 2 });
        g.fillStyle = 'rgba(255,255,255,.55)';
        g.beginPath();
        g.ellipse(gx - 14, -136, 14, 7, -0.35, 0, TAU);
        g.fill();
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'goggles',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(700, 400, 350, 290, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -210, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'cyber_visor') {
    const main = spr(560, 220, 280, 110, (g) => {
      // Sleek wrap-around glowing cyber visor over eyes
      const frame = new Path2D();
      frame.moveTo(-212, -2);
      frame.quadraticCurveTo(0, -32, 212, -2);
      frame.lineTo(192, 68);
      frame.lineTo(28, 68);
      frame.lineTo(0, 44);
      frame.lineTo(-28, 68);
      frame.lineTo(-192, 68);
      frame.closePath();
      paper(g, frame, { fill: bp.darkColor || '#15122b', border: 9, lw: 3.5 });

      const screen = new Path2D();
      screen.moveTo(-194, 8);
      screen.quadraticCurveTo(0, -18, 194, 8);
      screen.lineTo(178, 56);
      screen.lineTo(32, 56);
      screen.lineTo(0, 34);
      screen.lineTo(-32, 56);
      screen.lineTo(-178, 56);
      screen.closePath();
      g.save();
      const vg = g.createLinearGradient(-190, 0, 190, 56);
      vg.addColorStop(0, bp.accentColor || '#00f5ff');
      vg.addColorStop(0.5, bp.trimColor || '#ff38b8');
      vg.addColorStop(1, bp.accentColor || '#00f5ff');
      g.globalAlpha = 0.72;
      g.fillStyle = vg;
      g.fill(screen);
      g.globalAlpha = 0.9;
      g.strokeStyle = '#ffffff';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(-150, 24);
      g.lineTo(-65, 24);
      g.moveTo(70, 36);
      g.lineTo(145, 36);
      g.stroke();
      g.restore();
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'sunglasses',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(580, 260, 290, 120, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -48, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'cyber_headphones') {
    const main = spr(680, 440, 340, 310, (g) => {
      const band = new Path2D();
      band.ellipse(0, 10, 244, 252, 0, Math.PI * 1.05, Math.PI * 1.95, false);
      g.save();
      g.lineCap = 'round';
      g.strokeStyle = '#fffdf4';
      g.lineWidth = 30;
      g.stroke(band);
      g.strokeStyle = bp.darkColor || '#1e1836';
      g.lineWidth = 18;
      g.stroke(band);
      g.restore();
      // Glowing cyber cat-ears on headband
      [-1, 1].forEach((s) => {
        const ear = new Path2D();
        ear.moveTo(s * 68, -198);
        ear.lineTo(s * 124, -290);
        ear.lineTo(s * 164, -166);
        ear.closePath();
        paper(g, ear, { fill: bp.darkColor || '#1e1836', border: 9, lw: 3 });
        const inner = new Path2D();
        inner.moveTo(s * 86, -198);
        inner.lineTo(s * 120, -258);
        inner.lineTo(s * 144, -180);
        inner.closePath();
        paper(g, inner, { fill: bp.accentColor || '#00f5ff', border: 3, shadow: false, lw: 2 });
      });
      // Neon earcups
      [-1, 1].forEach((s) => {
        paper(g, ell(s * 246, 16, 44, 62), { fill: bp.darkColor || '#1e1836', border: 10, lw: 3 });
        paper(g, ell(s * 246, 16, 26, 40), { fill: bp.accentColor || '#00f5ff', border: 4, shadow: false, lw: 2 });
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'muffs',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(700, 480, 350, 340, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -295, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'cat_ears') {
    const main = spr(660, 460, 330, 380, (g) => {
      const band = new Path2D();
      band.moveTo(-212, -138);
      band.quadraticCurveTo(0, -228, 212, -138);
      band.lineTo(212, -112);
      band.quadraticCurveTo(0, -202, -212, -112);
      band.closePath();
      paper(g, band, { fill: bp.baseColor, border: 8, lw: 3 });

      [-1, 1].forEach((s) => {
        const ear = new Path2D();
        ear.moveTo(s * 54, -178);
        ear.bezierCurveTo(s * 96, -286, s * 158, -326, s * 184, -296);
        ear.bezierCurveTo(s * 202, -252, s * 186, -184, s * 168, -142);
        ear.closePath();
        paper(g, ear, {
          fill: bp.baseColor,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'velvet' : bp.texture, 40, -340, 170, 210, texD),
        });
        const inner = new Path2D();
        inner.moveTo(s * 76, -176);
        inner.bezierCurveTo(s * 108, -252, s * 148, -280, s * 162, -264);
        inner.bezierCurveTo(s * 170, -234, s * 158, -184, s * 144, -158);
        inner.closePath();
        paper(g, inner, { fill: bp.accentColor, border: 4, shadow: false, lw: 2 });
      });
      bow(g, -108, -178, 24, bp.accentColor, -18);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'antlers',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(680, 500, 340, 410, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -310, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'pumpkin_basket') {
    const main = spr(320, 340, 160, 175, (g) => {
      // Curved handle over basket
      g.strokeStyle = '#fffdf6';
      g.lineWidth = 16;
      g.lineCap = 'round';
      g.beginPath();
      g.arc(0, -48, 72, Math.PI * 1.05, -0.05);
      g.stroke();
      g.strokeStyle = bp.darkColor || '#2c1b47';
      g.lineWidth = 8;
      g.beginPath();
      g.arc(0, -48, 72, Math.PI * 1.05, -0.05);
      g.stroke();

      // Colorful candies peeking out top
      [
        [-38, -56, '#a64fd9', -0.35],
        [4, -64, '#f7c948', 0.15],
        [38, -54, '#ff5277', 0.4],
      ].forEach(([cx, cy, ccol, crot]) => {
        g.save();
        g.translate(Number(cx), Number(cy));
        g.rotate(Number(crot));
        const candy = new Path2D();
        rr(candy, -18, -10, 36, 20, 9);
        paper(g, candy, { fill: String(ccol), border: 5, shadow: false, lw: 2 });
        g.restore();
      });

      // Carved jack-o'-lantern body
      const pump = smooth([
        [-84, -40],
        [-100, 18],
        [-72, 74],
        [0, 86],
        [72, 74],
        [100, 18],
        [84, -40],
        [0, -50],
      ]);
      paper(g, pump, {
        fill: bp.baseColor || '#f27c22',
        border: 12,
        tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'plain' : bp.texture, -105, -55, 210, 145, texD),
      });

      // Pumpkin ribs
      g.strokeStyle = 'rgba(130, 48, 12, 0.35)';
      g.lineWidth = 4;
      [-42, 42].forEach((rx) => {
        g.beginPath();
        g.moveTo(rx * 0.7, -46);
        g.quadraticCurveTo(rx * 1.15, 20, rx * 0.7, 80);
        g.stroke();
      });

      // Glowing jack-o'-lantern eyes & happy grin
      g.fillStyle = '#ffe875';
      [[-32, 4], [32, 4]].forEach(([ex, ey]) => {
        g.beginPath();
        g.moveTo(ex, ey - 16);
        g.lineTo(ex + 16, ey + 12);
        g.lineTo(ex - 16, ey + 12);
        g.closePath();
        g.fill();
      });
      const grin = new Path2D();
      grin.moveTo(-44, 28);
      grin.quadraticCurveTo(0, 64, 44, 28);
      grin.lineTo(30, 38);
      grin.lineTo(18, 28);
      grin.lineTo(0, 42);
      grin.lineTo(-18, 28);
      grin.lineTo(-30, 38);
      grin.closePath();
      g.fill(grin);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'pumpkin_basket',
      main,
      anchor: [705, 1020],
      head: false,
      fly: spr(340, 370, 170, 195, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -142, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'firefighter_hat') {
    const main = spr(760, 480, 380, 380, (g) => {
      // Swept protective neck brim
      const backBrim = new Path2D();
      backBrim.moveTo(-266, -112);
      backBrim.quadraticCurveTo(0, -162, 266, -112);
      backBrim.lineTo(250, -68);
      backBrim.quadraticCurveTo(0, -112, -250, -68);
      backBrim.closePath();
      paper(g, backBrim, { fill: bp.darkColor || '#a8262e', border: 12, lw: 3 });

      const dome = new Path2D();
      dome.moveTo(-214, -124);
      dome.bezierCurveTo(-218, -284, -112, -342, 0, -342);
      dome.bezierCurveTo(112, -342, 218, -284, 214, -124);
      dome.quadraticCurveTo(0, -148, -214, -124);
      dome.closePath();
      paper(g, dome, { fill: bp.baseColor || '#d9484f', border: 14 });

      // Top helmet ridge + reflective stripe
      const ridge = new Path2D();
      rr(ridge, -22, -342, 44, 140, 18);
      paper(g, ridge, { fill: bp.darkColor || '#a8262e', border: 6, shadow: false, lw: 2.4 });
      const shield = smooth([[-48, -278], [48, -278], [52, -212], [0, -182], [-52, -212]]);
      paper(g, shield, { fill: bp.accentColor || '#ffe14d', border: 7, shadow: false, lw: 2.6 });
      g.fillStyle = bp.baseColor || '#d9484f';
      g.fillRect(-10, -254, 20, 42);
      g.fillRect(-22, -242, 44, 18);
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(780, 520, 390, 410, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -365, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'police_hat' || cut === 'pilot_hat') {
    const isPilot = cut === 'pilot_hat';
    const main = spr(740, 480, 370, 380, (g) => {
      // Structured crown
      const crown = new Path2D();
      crown.moveTo(-184, -158);
      crown.lineTo(-244, -278);
      crown.quadraticCurveTo(0, -338, 244, -278);
      crown.lineTo(184, -158);
      crown.closePath();
      paper(g, crown, { fill: bp.baseColor || '#263a66', border: 13 });

      const band = new Path2D();
      rr(band, -190, -178, 380, 46, 10);
      paper(g, band, { fill: bp.darkColor || '#152240', border: 8, shadow: false, lw: 2.6 });

      // Glossy visor brim
      const brim = new Path2D();
      brim.moveTo(-188, -142);
      brim.quadraticCurveTo(0, -96, 188, -142);
      brim.quadraticCurveTo(0, -162, -188, -142);
      brim.closePath();
      paper(g, brim, { fill: '#171c2b', border: 9, shadow: false, lw: 2.6 });

      // Gold chin strap
      const strap = new Path2D();
      rr(strap, -182, -148, 364, 14, 6);
      paper(g, strap, { fill: bp.accentColor || '#f7c948', border: 4, shadow: false, lw: 2 });

      if (isPilot) {
        // Golden wings emblem
        const wings = smooth([[-76, -240], [-28, -248], [0, -264], [28, -248], [76, -240], [52, -214], [0, -206], [-52, -214]]);
        paper(g, wings, { fill: bp.accentColor || '#f7c948', border: 5, shadow: false, lw: 2.2 });
        paper(g, ell(0, -234, 16, 16), { fill: bp.trimColor || '#fffdf6', border: 3, shadow: false, lw: 1.8 });
      } else {
        // Police star badge
        paper(g, star5(0, -236, 36, 0), { fill: bp.accentColor || '#f7c948', border: 6, shadow: false, lw: 2.2 });
      }
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(760, 520, 380, 410, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -340, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'hard_hat') {
    const main = spr(740, 460, 370, 360, (g) => {
      const dome = new Path2D();
      dome.moveTo(-214, -124);
      dome.bezierCurveTo(-212, -284, -108, -334, 0, -334);
      dome.bezierCurveTo(108, -334, 212, -284, 214, -124);
      dome.quadraticCurveTo(0, -144, -214, -124);
      dome.closePath();
      paper(g, dome, { fill: bp.baseColor || '#f7c948', border: 14 });
      const ridge = new Path2D();
      rr(ridge, -24, -334, 48, 166, 18);
      paper(g, ridge, { fill: bp.accentColor || '#ff9b26', border: 6, shadow: false, lw: 2.4 });
      const brim = new Path2D();
      brim.ellipse(0, -124, 238, 32, 0, 0, TAU);
      paper(g, brim, { fill: bp.darkColor || '#d49a1e', border: 10, shadow: false, lw: 2.8 });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'hat',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(760, 500, 380, 390, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -350, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'camera') {
    const main = spr(360, 340, 180, 90, (g) => {
      // Camera strap around neck
      g.save();
      g.lineCap = 'round';
      const strap = new Path2D();
      strap.moveTo(-70, -24);
      strap.quadraticCurveTo(-52, 84, -32, 134);
      strap.moveTo(70, -24);
      strap.quadraticCurveTo(52, 84, 32, 134);
      g.strokeStyle = '#fffdf4';
      g.lineWidth = 18;
      g.stroke(strap);
      g.strokeStyle = bp.accentColor || '#d9484f';
      g.lineWidth = 10;
      g.stroke(strap);
      g.restore();

      // Vintage/pro camera body
      const body = new Path2D();
      rr(body, -58, 128, 116, 76, 16);
      paper(g, body, { fill: bp.baseColor || '#2e2b38', border: 10, lw: 3 });
      const grip = new Path2D();
      rr(grip, -54, 150, 108, 36, 8);
      paper(g, grip, { fill: bp.darkColor || '#191720', border: 4, shadow: false, lw: 2 });
      const topBump = new Path2D();
      rr(topBump, -24, 112, 48, 20, 8);
      paper(g, topBump, { fill: bp.trimColor || '#dfe6ed', border: 5, shadow: false, lw: 2 });
      // Multi-ring lens
      paper(g, ell(0, 168, 32, 32), { fill: '#dfe6ed', border: 6, shadow: false, lw: 2.4 });
      paper(g, ell(0, 168, 22, 22), { fill: '#22304a', border: 3, shadow: false, lw: 2 });
      paper(g, ell(0, 168, 12, 12), { fill: '#48b8d6', border: 2, shadow: false, lw: 1.5 });
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.arc(-6, 162, 4.5, 0, TAU);
      g.fill();
      // Flash
      paper(g, ell(38, 142, 8, 6), { fill: '#ffe169', border: 3, shadow: false, lw: 1.5 });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'scarf',
      main,
      anchor: [540, 806],
      head: false,
      fly: spr(380, 380, 190, 110, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -56, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (cut === 'robot_antenna') {
    const main = spr(660, 480, 330, 400, (g) => {
      const band = new Path2D();
      band.moveTo(-212, -138);
      band.quadraticCurveTo(0, -228, 212, -138);
      band.lineTo(212, -112);
      band.quadraticCurveTo(0, -202, -212, -112);
      band.closePath();
      paper(g, band, { fill: bp.darkColor || '#465870', border: 8, lw: 3 });

      // Side ear bolts
      [-1, 1].forEach((s) => {
        paper(g, ell(s * 222, -108, 26, 36), { fill: bp.baseColor || '#9ab0c7', border: 8, lw: 2.6 });
        paper(g, ell(s * 222, -108, 12, 18), { fill: bp.accentColor || '#00f5ff', border: 3, shadow: false, lw: 1.8 });
      });

      // Dual springy robot antennas with glowing bulbs
      [-1, 1].forEach((s) => {
        g.save();
        g.lineCap = 'round';
        g.strokeStyle = '#fffdf4';
        g.lineWidth = 18;
        g.beginPath();
        g.moveTo(s * 84, -184);
        g.bezierCurveTo(s * 116, -242, s * 100, -276, s * 136, -318);
        g.stroke();
        g.strokeStyle = bp.darkColor || '#465870';
        g.lineWidth = 10;
        g.stroke();
        g.restore();

        paper(g, ell(s * 138, -322, 22, 22), { fill: bp.accentColor || '#00f5ff', border: 7, lw: 2.6 });
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(s * 138 - 6, -328, 6, 0, TAU);
        g.fill();
      });
    });
    return {
      id: bp.id,
      name: bp.name,
      type: 'tiara',
      main,
      anchor: [540, 555],
      head: true,
      fly: spr(680, 520, 340, 425, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, -356, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  if (
    cut === 'pet_cat' ||
    cut === 'pet_dog' ||
    cut === 'pet_bunny' ||
    cut === 'pet_fox' ||
    cut === 'pet_owl' ||
    cut === 'pet_bear' ||
    cut === 'pet_panda' ||
    cut === 'pet_unicorn' ||
    cut === 'pet_dragon' ||
    cut === 'pet_penguin' ||
    cut === 'pet_butterfly' ||
    cut === 'pet_frog' ||
    cut === 'pet_robot' ||
    cut === 'pet_drone' ||
    cut === 'pet_mecha_cat'
  ) {
    const isHoverPet =
      cut === 'pet_owl' ||
      cut === 'pet_dragon' ||
      cut === 'pet_butterfly' ||
      cut === 'pet_drone';
    const baseC = bp.baseColor || '#f4dec2';
    const darkC = bp.darkColor || '#c9a67d';
    const accentC = bp.accentColor || '#d9484f';
    const trimC = bp.trimColor || '#fffdf6';
    const isWitchStyle = bp.style === 'halloween';

    const drawPetEyesAndCheeks = (
      g: CanvasRenderingContext2D,
      ex: number,
      ey: number,
      cy: number,
      eyeCol = '#2a1924',
      irisCol = isWitchStyle ? '#f59e28' : '#4a2f24'
    ) => {
      [-1, 1].forEach((s) => {
        const rg = g.createRadialGradient(s * (ex + 12), cy, 2, s * (ex + 12), cy, 18);
        rg.addColorStop(0, 'rgba(244,132,142,0.58)');
        rg.addColorStop(1, 'rgba(244,132,142,0)');
        g.fillStyle = rg;
        g.beginPath();
        g.arc(s * (ex + 12), cy, 18, 0, TAU);
        g.fill();

        g.fillStyle = irisCol;
        g.beginPath();
        g.ellipse(s * ex, ey, 11, 13, 0, 0, TAU);
        g.fill();

        g.fillStyle = eyeCol;
        g.beginPath();
        g.ellipse(s * ex, ey + 1, 7.5, 9.5, 0, 0, TAU);
        g.fill();

        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(s * ex - 3.5, ey - 4.5, 4.2, 0, TAU);
        g.fill();
        g.beginPath();
        g.arc(s * ex + 3.2, ey + 4, 2, 0, TAU);
        g.fill();
      });
    };

    const sprH = cut === 'pet_bunny' || cut === 'pet_unicorn' ? 400 : isHoverPet ? 330 : 360;
    const sprOy = cut === 'pet_bunny' || cut === 'pet_unicorn' ? 235 : isHoverPet ? 170 : 200;

    const main = spr(360, sprH, 180, sprOy, (g) => {
      // Soft ground shadow for floor pets
      if (!isHoverPet) {
        g.fillStyle = 'rgba(90,60,40,0.16)';
        g.beginPath();
        g.ellipse(4, 122, 82, 16, 0, 0, TAU);
        g.fill();
      }

      if (cut === 'pet_cat') {
        // Curled kitty tail
        const tail = new Path2D();
        tail.moveTo(38, 92);
        tail.bezierCurveTo(118, 102, 134, 14, 92, -16);
        tail.bezierCurveTo(72, -30, 56, -8, 72, 12);
        tail.bezierCurveTo(96, 36, 86, 74, 34, 68);
        tail.closePath();
        paper(g, tail, {
          fill: baseC,
          border: 11,
          tex: (gg) => applyTexture(gg, bp.texture, 30, -35, 110, 145, texD),
        });
        g.save();
        g.clip(tail);
        g.fillStyle = trimC;
        g.beginPath();
        g.arc(82, -8, 22, 0, TAU);
        g.fill();
        g.restore();

        // Sitting body
        const body = new Path2D();
        body.moveTo(-42, 4);
        body.bezierCurveTo(-68, 42, -68, 108, -36, 114);
        body.quadraticCurveTo(0, 122, 36, 114);
        body.bezierCurveTo(68, 108, 68, 42, 42, 4);
        body.closePath();
        paper(g, body, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -75, -5, 150, 130, texD),
        });
        g.fillStyle = trimC;
        g.fill(ell(0, 62, 32, 40));

        // Front paws
        [-22, 22].forEach((px) => {
          const paw = ell(px, 106, 17, 11);
          paper(g, paw, { fill: trimC, border: 7, shadow: false, lw: 2.5 });
        });

        // Pointed kitty ears
        [-1, 1].forEach((s) => {
          const ear = new Path2D();
          ear.moveTo(s * 20, -90);
          ear.lineTo(s * 64, -142);
          ear.lineTo(s * 66, -70);
          ear.closePath();
          paper(g, ear, { fill: baseC, border: 11, lw: 3 });

          const inner = new Path2D();
          inner.moveTo(s * 30, -88);
          inner.lineTo(s * 56, -124);
          inner.lineTo(s * 58, -78);
          inner.closePath();
          paper(g, inner, { fill: '#f6a8b8', border: 3, shadow: false, lw: 1.8 });
        });

        // Head
        const head = ell(0, -48, 68, 56);
        paper(g, head, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -72, -110, 144, 116, texD),
        });
        drawPetEyesAndCheeks(g, 28, -50, -34, '#1b1120', isWitchStyle ? '#f7b731' : '#589c78');

        // Cute cat nose, mouth & whiskers
        g.fillStyle = '#f28b9c';
        g.beginPath();
        g.moveTo(-6, -34);
        g.lineTo(6, -34);
        g.lineTo(0, -27);
        g.closePath();
        g.fill();

        g.strokeStyle = '#46311f';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(0, -27);
        g.quadraticCurveTo(-7, -18, -14, -22);
        g.moveTo(0, -27);
        g.quadraticCurveTo(7, -18, 14, -22);
        g.stroke();

        g.strokeStyle = isWitchStyle ? 'rgba(255,235,200,0.65)' : 'rgba(90,62,42,0.5)';
        g.lineWidth = 2.2;
        [-1, 1].forEach((s) => {
          [-40, -32, -24].forEach((wy, wi) => {
            g.beginPath();
            g.moveTo(s * 42, wy);
            g.lineTo(s * 76, wy + (wi - 1) * 5);
            g.stroke();
          });
        });

        // Collar ribbon & bell/star charm
        const col = new Path2D();
        rr(col, -40, 2, 80, 16, 8);
        paper(g, col, { fill: accentC, border: 6, shadow: false, lw: 2.5 });
        bow(g, 0, 10, 20, accentC, 0);
        g.fillStyle = '#f7c948';
        g.fill(star5(0, 26, 9, 0));
      } else if (cut === 'pet_dog') {
        // Wagging puppy tail
        const tail = new Path2D();
        tail.moveTo(42, 84);
        tail.bezierCurveTo(106, 78, 124, 24, 98, 12);
        tail.bezierCurveTo(78, 4, 70, 34, 74, 52);
        tail.bezierCurveTo(68, 68, 48, 66, 36, 66);
        tail.closePath();
        paper(g, tail, { fill: darkC, border: 11, lw: 3 });

        // Sitting body
        const body = new Path2D();
        body.moveTo(-46, 2);
        body.bezierCurveTo(-70, 42, -68, 108, -36, 114);
        body.quadraticCurveTo(0, 122, 36, 114);
        body.bezierCurveTo(68, 108, 70, 42, 46, 2);
        body.closePath();
        paper(g, body, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -75, -5, 150, 130, texD),
        });
        g.fillStyle = trimC;
        g.fill(ell(0, 64, 34, 40));

        [-24, 24].forEach((px) => {
          paper(g, ell(px, 106, 18, 12), { fill: trimC, border: 7, shadow: false, lw: 2.5 });
        });

        // Head
        const head = ell(0, -46, 66, 56);
        paper(g, head, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -70, -108, 140, 116, texD),
        });

        // Floppy puppy ears
        [-1, 1].forEach((s) => {
          const ear = new Path2D();
          ear.moveTo(s * 48, -82);
          ear.bezierCurveTo(s * 92, -74, s * 102, -4, s * 78, 14);
          ear.bezierCurveTo(s * 54, 22, s * 46, -24, s * 48, -56);
          ear.closePath();
          paper(g, ear, { fill: darkC, border: 10, lw: 3 });
        });

        // Cream snout & rosy cheeks
        g.fillStyle = trimC;
        g.fill(ell(0, -24, 30, 20));
        drawPetEyesAndCheeks(g, 27, -54, -34, '#24140c', '#5e3920');

        // Puppy nose & happy tongue smile
        g.fillStyle = '#3a2218';
        g.fill(ell(0, -31, 11, 8));
        g.fillStyle = 'rgba(255,255,255,0.45)';
        g.beginPath();
        g.arc(-3, -33, 3, 0, TAU);
        g.fill();

        g.fillStyle = '#f27c8c';
        g.beginPath();
        g.ellipse(0, -11, 7.5, 9, 0, 0, TAU);
        g.fill();

        g.strokeStyle = '#3a2218';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(0, -23);
        g.lineTo(0, -17);
        g.moveTo(-14, -20);
        g.quadraticCurveTo(-6, -11, 0, -17);
        g.quadraticCurveTo(6, -11, 14, -20);
        g.stroke();

        // Collar + heart tag
        const col = new Path2D();
        rr(col, -42, 4, 84, 16, 8);
        paper(g, col, { fill: accentC, border: 6, shadow: false, lw: 2.5 });
        g.fillStyle = '#f7c948';
        g.fill(heart(0, 26, 12));
      } else if (cut === 'pet_bunny') {
        // Fluffy cotton tail
        paper(g, ell(58, 86, 25, 24), { fill: trimC, border: 10, lw: 3 });

        // Body
        const body = new Path2D();
        body.moveTo(-42, 6);
        body.bezierCurveTo(-68, 44, -66, 108, -34, 114);
        body.quadraticCurveTo(0, 122, 34, 114);
        body.bezierCurveTo(66, 108, 68, 44, 42, 6);
        body.closePath();
        paper(g, body, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -72, 0, 144, 125, texD),
        });
        g.fillStyle = trimC;
        g.fill(ell(0, 64, 34, 40));
        [-22, 22].forEach((px) => {
          paper(g, ell(px, 106, 17, 11), { fill: trimC, border: 7, shadow: false, lw: 2.5 });
        });

        // Tall bunny ears (left straight, right playfully bent)
        g.save();
        g.translate(-26, -88);
        g.rotate(-12 * RAD);
        const earL = ell(0, -56, 22, 62);
        paper(g, earL, { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(0, -54, 11, 44), { fill: '#f8b4c4', border: 3, shadow: false, lw: 1.8 });
        g.restore();

        g.save();
        g.translate(28, -86);
        g.rotate(26 * RAD);
        const earR = ell(0, -54, 22, 60);
        paper(g, earR, { fill: baseC, border: 11, lw: 3 });
        paper(g, ell(0, -52, 11, 42), { fill: '#f8b4c4', border: 3, shadow: false, lw: 1.8 });
        g.restore();

        // Bunny head
        const head = ell(0, -46, 65, 54);
        paper(g, head, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -68, -104, 136, 112, texD),
        });
        drawPetEyesAndCheeks(g, 26, -50, -34, '#2a1820', '#703d52');

        g.fillStyle = '#f28b9c';
        g.fill(ell(0, -32, 8, 6));
        g.strokeStyle = '#5a3a42';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(0, -26);
        g.quadraticCurveTo(-7, -18, -13, -21);
        g.moveTo(0, -26);
        g.quadraticCurveTo(7, -18, 13, -21);
        g.stroke();

        // Ear bow + collar bow
        bow(g, -40, -96, 19, accentC, -20);
        const col = new Path2D();
        rr(col, -38, 4, 76, 15, 7);
        paper(g, col, { fill: accentC, border: 6, shadow: false, lw: 2.5 });
        bow(g, 0, 12, 20, accentC, 0);
      } else if (cut === 'pet_fox') {
        // Lush curled bushy fox tail
        const tail = new Path2D();
        tail.moveTo(34, 96);
        tail.bezierCurveTo(132, 114, 156, 20, 108, -28);
        tail.bezierCurveTo(84, -46, 56, -24, 74, 6);
        tail.bezierCurveTo(96, 36, 86, 76, 34, 68);
        tail.closePath();
        paper(g, tail, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, 30, -45, 130, 160, texD),
        });
        g.save();
        g.clip(tail);
        g.fillStyle = trimC;
        g.beginPath();
        g.arc(94, -14, 30, 0, TAU);
        g.fill();
        g.restore();

        // Fox body
        const body = new Path2D();
        body.moveTo(-40, 2);
        body.bezierCurveTo(-64, 42, -62, 108, -32, 114);
        body.quadraticCurveTo(0, 122, 32, 114);
        body.bezierCurveTo(62, 108, 64, 42, 40, 2);
        body.closePath();
        paper(g, body, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -68, -4, 136, 128, texD),
        });

        // Fluffy cream chest ruff
        const ruff = new Path2D();
        ruff.moveTo(-42, 4);
        ruff.quadraticCurveTo(-24, 54, 0, 74);
        ruff.quadraticCurveTo(24, 54, 42, 4);
        ruff.closePath();
        paper(g, ruff, { fill: trimC, border: 6, shadow: false, lw: 2.4 });

        // Dark fox paws
        [-22, 22].forEach((px) => {
          paper(g, ell(px, 106, 16, 11), { fill: darkC, border: 7, shadow: false, lw: 2.5 });
        });

        // Tall fox ears
        [-1, 1].forEach((s) => {
          const ear = new Path2D();
          ear.moveTo(s * 22, -88);
          ear.lineTo(s * 68, -148);
          ear.lineTo(s * 70, -64);
          ear.closePath();
          paper(g, ear, { fill: baseC, border: 11, lw: 3 });
          g.save();
          g.clip(ear);
          g.fillStyle = darkC;
          g.fillRect(s > 0 ? 46 : -74, -154, 30, 38);
          g.restore();

          const inner = new Path2D();
          inner.moveTo(s * 32, -86);
          inner.lineTo(s * 56, -124);
          inner.lineTo(s * 58, -74);
          inner.closePath();
          paper(g, inner, { fill: trimC, border: 3, shadow: false, lw: 1.8 });
        });

        // Fox head with fluffy cheeks
        const head = smooth([
          [0, -96],
          [56, -80],
          [80, -34],
          [48, -6],
          [0, 6],
          [-48, -6],
          [-80, -34],
          [-56, -80],
        ]);
        paper(g, head, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -82, -102, 164, 112, texD),
        });
        g.save();
        g.clip(head);
        [-1, 1].forEach((s) => {
          g.fillStyle = trimC;
          g.beginPath();
          g.ellipse(s * 42, -10, 42, 24, s * -0.25, 0, TAU);
          g.fill();
        });
        g.restore();

        drawPetEyesAndCheeks(g, 28, -48, -28, '#26140c', '#8c4c1c');

        g.fillStyle = '#2d1c16';
        g.fill(ell(0, -18, 9, 7));
        g.strokeStyle = '#3d261c';
        g.lineWidth = 2.8;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(-12, -12);
        g.quadraticCurveTo(0, -3, 12, -12);
        g.stroke();

        // Cozy forest bow/scarf at neck
        const col = new Path2D();
        rr(col, -38, 2, 76, 15, 7);
        paper(g, col, { fill: accentC, border: 6, shadow: false, lw: 2.5 });
        bow(g, 0, 10, 20, accentC, 0);
      } else if (cut === 'pet_owl') {
        // Spread cute owl wings
        [-1, 1].forEach((s) => {
          const wing = new Path2D();
          wing.moveTo(s * 48, -8);
          wing.bezierCurveTo(s * 124, -22, s * 138, 36, s * 96, 62);
          wing.bezierCurveTo(s * 72, 74, s * 54, 48, s * 48, 26);
          wing.closePath();
          paper(g, wing, {
            fill: darkC,
            border: 11,
            tex: (gg) => applyTexture(gg, bp.texture, s > 0 ? 44 : -140, -26, 98, 102, texD),
          });
        });

        // Cute ear tufts
        [-1, 1].forEach((s) => {
          const tuft = new Path2D();
          tuft.moveTo(s * 26, -68);
          tuft.lineTo(s * 62, -102);
          tuft.lineTo(s * 54, -52);
          tuft.closePath();
          paper(g, tuft, { fill: darkC, border: 9, lw: 2.8 });
        });

        // Plump oval owl body
        const body = ell(0, 0, 68, 76);
        paper(g, body, {
          fill: baseC,
          border: 13,
          tex: (gg) => applyTexture(gg, bp.texture, -72, -80, 144, 160, texD),
        });

        // Cream belly patch with scalloped feather marks
        const belly = ell(0, 32, 46, 40);
        paper(g, belly, { fill: trimC, border: 5, shadow: false, lw: 2 });
        g.strokeStyle = darkC;
        g.globalAlpha *= 0.45;
        g.lineWidth = 2.6;
        [18, 34, 50].forEach((fy, ri) => {
          [-18 + (ri % 2) * 8, 6 + (ri % 2) * 8].forEach((fx) => {
            g.beginPath();
            g.arc(fx, fy, 9, 0.15 * Math.PI, 0.85 * Math.PI);
            g.stroke();
          });
        });
        g.globalAlpha /= 0.45;

        // Big owl eye discs
        [-26, 26].forEach((ox) => {
          paper(g, ell(ox, -24, 24, 24), { fill: trimC, border: 6, shadow: false, lw: 2.2 });
        });
        drawPetEyesAndCheeks(g, 26, -24, -2, '#1f1428', accentC);

        // Golden owl beak
        const beak = new Path2D();
        beak.moveTo(-9, -18);
        beak.lineTo(9, -18);
        beak.lineTo(0, -3);
        beak.closePath();
        paper(g, beak, { fill: '#f2b134', border: 4, shadow: false, lw: 2 });

        // Little feet & tiny bow/star
        [-22, 22].forEach((fx) => {
          paper(g, ell(fx, 76, 13, 8), { fill: '#f2b134', border: 5, shadow: false, lw: 2 });
        });
        bow(g, 0, -68, 17, accentC, 0);
      } else if (cut === 'pet_bear') {
        // Sitting bear legs/paws
        [-44, 44].forEach((lx) => {
          const leg = ell(lx, 98, 22, 18);
          paper(g, leg, { fill: darkC, border: 9, lw: 2.6 });
          g.fillStyle = trimC;
          g.fill(ell(lx, 99, 11, 9));
        });

        // Chubby bear body
        const body = ell(0, 56, 62, 58);
        paper(g, body, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -66, -4, 132, 122, texD),
        });
        const tummy = ell(0, 62, 36, 36);
        paper(g, tummy, { fill: trimC, border: 5, shadow: false, lw: 2 });
        g.strokeStyle = 'rgba(130,85,55,0.4)';
        g.lineWidth = 2.2;
        g.setLineDash([5, 5]);
        g.stroke(ell(0, 62, 30, 30));
        g.setLineDash([]);

        // Bear arms
        [-48, 48].forEach((ax) => {
          const arm = ell(ax, 42, 18, 28);
          paper(g, arm, { fill: baseC, border: 9, lw: 2.6 });
        });

        // Round teddy ears
        [-1, 1].forEach((s) => {
          paper(g, ell(s * 54, -92, 24, 23), { fill: baseC, border: 10, lw: 3 });
          paper(g, ell(s * 54, -92, 12, 12), { fill: trimC, border: 3, shadow: false, lw: 1.8 });
        });

        // Bear head
        const head = ell(0, -44, 70, 58);
        paper(g, head, {
          fill: baseC,
          border: 12,
          tex: (gg) => applyTexture(gg, bp.texture, -74, -106, 148, 120, texD),
        });
        g.fillStyle = trimC;
        g.fill(ell(0, -24, 30, 22));
        drawPetEyesAndCheeks(g, 28, -52, -32, '#24140c', '#4a2b18');

        g.fillStyle = '#4a2b18';
        g.fill(ell(0, -31, 10, 7.5));
        g.strokeStyle = '#4a2b18';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(0, -24);
        g.lineTo(0, -17);
        g.moveTo(-12, -18);
        g.quadraticCurveTo(0, -10, 12, -18);
        g.stroke();

        bow(g, 0, 12, 22, accentC, 0);
      } else if (cut === 'pet_panda') {
        // Cute roly-poly panda
        [-42, 42].forEach((lx) => {
          paper(g, ell(lx, 102, 22, 16), { fill: darkC, border: 8, lw: 2.6 });
          g.fillStyle = trimC;
          g.fill(ell(lx, 103, 10, 7));
        });
        const body = ell(0, 58, 60, 56);
        paper(g, body, { fill: baseC, border: 12 });
        const band = new Path2D();
        band.ellipse(0, 22, 54, 18, 0, 0, TAU);
        paper(g, band, { fill: darkC, border: 4, shadow: false, lw: 2 });
        [-48, 48].forEach((ax) => {
          paper(g, ell(ax, 46, 18, 28), { fill: darkC, border: 8, lw: 2.6 });
        });
        [-1, 1].forEach((s) => {
          paper(g, ell(s * 54, -92, 24, 22), { fill: darkC, border: 9, lw: 3 });
        });
        paper(g, ell(0, -44, 68, 58), { fill: baseC, border: 12 });
        [-1, 1].forEach((s) => {
          g.save();
          g.translate(s * 28, -46);
          g.rotate(s * 0.28);
          paper(g, ell(0, 0, 18, 22), { fill: darkC, border: 3, shadow: false, lw: 1.8 });
          g.restore();
        });
        drawPetEyesAndCheeks(g, 27, -48, -28, '#1a1418', '#2a2228');
        g.fillStyle = darkC;
        g.fill(ell(0, -30, 9, 6.5));
        bow(g, 0, 14, 20, accentC, 0);
      } else if (cut === 'pet_unicorn') {
        // Pastel unicorn with golden spiral horn & fluffy mane
        const tail = smooth([[-48, 44], [-108, 24], [-126, 72], [-88, 112], [-56, 78]]);
        paper(g, tail, { fill: accentC, border: 9, lw: 2.6 });
        [-34, 34].forEach((lx) => {
          paper(g, ell(lx, 106, 15, 16), { fill: baseC, border: 8, lw: 2.6 });
          paper(g, ell(lx, 116, 14, 7), { fill: '#f7c948', border: 3, shadow: false, lw: 1.8 });
        });
        paper(g, ell(0, 62, 52, 54), { fill: baseC, border: 12 });
        paper(g, ell(0, 66, 30, 34), { fill: trimC, border: 4, shadow: false, lw: 2 });
        g.fillStyle = accentC;
        g.fill(star5(0, 66, 13, 0.2));
        // Unicorn head & fluffy mane
        [-1, 1].forEach((s) => {
          const ear = smooth([[s * 34, -84], [s * 60, -138], [s * 66, -78]]);
          paper(g, ear, { fill: baseC, border: 8, lw: 2.8 });
          const inner = smooth([[s * 40, -86], [s * 55, -120], [s * 58, -82]]);
          paper(g, inner, { fill: accentC, border: 3, shadow: false, lw: 1.8 });
        });
        paper(g, ell(-34, -64, 34, 42), { fill: accentC, border: 8, lw: 2.4 });
        paper(g, ell(0, -40, 62, 54), { fill: baseC, border: 12 });
        // Golden spiral horn
        const horn = new Path2D();
        horn.moveTo(-14, -84);
        horn.lineTo(0, -162);
        horn.lineTo(14, -84);
        horn.closePath();
        paper(g, horn, { fill: '#f7c948', border: 8, lw: 2.8 });
        g.strokeStyle = '#d99a1e';
        g.lineWidth = 2.6;
        [-106, -124, -140].forEach((hy) => {
          g.beginPath();
          g.moveTo(-8, hy);
          g.lineTo(8, hy - 6);
          g.stroke();
        });
        paper(g, ell(-18, -88, 22, 16), { fill: accentC, border: 5, shadow: false, lw: 2 });
        paper(g, ell(14, -84, 18, 14), { fill: darkC, border: 5, shadow: false, lw: 2 });
        drawPetEyesAndCheeks(g, 26, -42, -26, '#261436', '#7b48b5');
        g.fillStyle = '#f28aa8';
        g.fill(ell(0, -24, 18, 12));
        bow(g, 0, 14, 19, accentC, 0);
      } else if (cut === 'pet_dragon') {
        // Hovering magical baby dragon
        [-1, 1].forEach((s) => {
          const wing = smooth([
            [s * 24, -10],
            [s * 96, -68],
            [s * 124, -12],
            [s * 88, 34],
            [s * 48, 20],
          ]);
          paper(g, wing, { fill: accentC, border: 9, lw: 2.8 });
        });
        const tail = smooth([[30, 60], [108, 72], [116, 22], [86, 4], [74, 42], [26, 44]]);
        paper(g, tail, { fill: baseC, border: 9, lw: 2.6 });
        paper(g, ell(0, 46, 52, 54), { fill: baseC, border: 12 });
        paper(g, ell(0, 50, 32, 36), { fill: trimC, border: 4, shadow: false, lw: 2 });
        // Horns
        [-1, 1].forEach((s) => {
          const horn = smooth([[s * 24, -76], [s * 50, -126], [s * 48, -72]]);
          paper(g, horn, { fill: accentC, border: 7, lw: 2.4 });
        });
        paper(g, ell(0, -34, 62, 52), { fill: baseC, border: 12 });
        drawPetEyesAndCheeks(g, 25, -38, -22, '#1c1824', '#d9486b');
        g.fillStyle = trimC;
        g.fill(ell(0, -18, 24, 14));
        g.fillStyle = darkC;
        g.fill(ell(-7, -20, 3.2, 3.2));
        g.fill(ell(7, -20, 3.2, 3.2));
        g.fillStyle = accentC;
        g.fill(star5(0, 50, 14, 0));
      } else if (cut === 'pet_penguin') {
        // Plump winter penguin with scarf
        [-32, 32].forEach((lx) => {
          paper(g, ell(lx, 108, 20, 11), { fill: '#f59c28', border: 7, lw: 2.4 });
        });
        [-1, 1].forEach((s) => {
          const flip = smooth([[s * 46, 22], [s * 86, 56], [s * 68, 86], [s * 44, 66]]);
          paper(g, flip, { fill: darkC, border: 9, lw: 2.6 });
        });
        paper(g, ell(0, 52, 56, 60), { fill: baseC, border: 12 });
        paper(g, ell(0, 56, 38, 44), { fill: trimC, border: 4, shadow: false, lw: 2 });
        paper(g, ell(0, -34, 60, 54), { fill: baseC, border: 12 });
        paper(g, ell(-18, -32, 24, 30), { fill: trimC, border: 0, shadow: false, lw: 0 });
        paper(g, ell(18, -32, 24, 30), { fill: trimC, border: 0, shadow: false, lw: 0 });
        drawPetEyesAndCheeks(g, 22, -38, -22, '#141822', '#263244');
        const beak = smooth([[-13, -24], [13, -24], [0, -8]]);
        paper(g, beak, { fill: '#f59c28', border: 4, shadow: false, lw: 2 });
        // Cozy scarf
        const sc = new Path2D();
        rr(sc, -44, 2, 88, 22, 10);
        paper(g, sc, { fill: accentC, border: 5, shadow: false, lw: 2.2 });
        bow(g, 0, 13, 17, accentC, 0);
      } else if (cut === 'pet_butterfly') {
        // Hovering paper butterfly with vibrant wings
        [-1, 1].forEach((s) => {
          const upWing = smooth([
            [s * 12, -16],
            [s * 92, -108],
            [s * 142, -52],
            [s * 126, 12],
            [s * 16, 12],
          ]);
          paper(g, upWing, {
            fill: baseC,
            border: 10,
            tex: (gg) => applyTexture(gg, bp.texture === 'plain' ? 'dots' : bp.texture, -150, -115, 300, 140, texD),
          });
          const loWing = smooth([
            [s * 12, 14],
            [s * 114, 18],
            [s * 96, 94],
            [s * 34, 96],
            [s * 12, 42],
          ]);
          paper(g, loWing, { fill: accentC, border: 9, lw: 2.8 });
          paper(g, ell(s * 82, -46, 18, 18), { fill: trimC, border: 4, shadow: false, lw: 2 });
          paper(g, ell(s * 66, 56, 12, 12), { fill: trimC, border: 3, shadow: false, lw: 1.8 });
          // Antennae
          g.strokeStyle = darkC;
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(s * 10, -56);
          g.quadraticCurveTo(s * 28, -104, s * 46, -106);
          g.stroke();
          g.fillStyle = accentC;
          g.beginPath();
          g.arc(s * 46, -106, 7, 0, TAU);
          g.fill();
        });
        paper(g, ell(0, 26, 20, 56), { fill: darkC, border: 8, lw: 2.6 });
        paper(g, ell(0, -32, 34, 30), { fill: baseC, border: 10 });
        drawPetEyesAndCheeks(g, 13, -34, -22, '#221426', '#4a2654');
      } else if (cut === 'pet_frog') {
        // Smiling bright green frog
        [-40, 40].forEach((lx) => {
          paper(g, ell(lx, 102, 22, 14), { fill: darkC, border: 8, lw: 2.4 });
        });
        paper(g, ell(0, 58, 56, 52), { fill: baseC, border: 12 });
        paper(g, ell(0, 62, 36, 36), { fill: trimC, border: 4, shadow: false, lw: 2 });
        // Raised top frog eye domes
        [-1, 1].forEach((s) => {
          paper(g, ell(s * 36, -80, 24, 24), { fill: baseC, border: 9, lw: 2.8 });
        });
        paper(g, ell(0, -34, 68, 48), { fill: baseC, border: 12 });
        drawPetEyesAndCheeks(g, 36, -80, -32, '#142216', '#264428');
        // Wide happy frog smile
        g.strokeStyle = '#244a28';
        g.lineWidth = 3.6;
        g.lineCap = 'round';
        g.beginPath();
        g.arc(0, -34, 26, 0.15 * Math.PI, 0.85 * Math.PI);
        g.stroke();
        // Tiny golden crown
        const cr = smooth([[-16, -74], [-20, -104], [-6, -90], [0, -110], [6, -90], [20, -104], [16, -74]]);
        paper(g, cr, { fill: accentC || '#f7c948', border: 5, shadow: false, lw: 2 });
        bow(g, 0, 14, 18, accentC, 0);
      } else if (cut === 'pet_robot') {
        // Retro-cute companion robot on the floor
        [-32, 32].forEach((lx) => {
          const foot = new Path2D();
          rr(foot, lx - 18, 92, 36, 22, 10);
          paper(g, foot, { fill: darkC, border: 8, lw: 2.6 });
        });
        // Antenna
        g.strokeStyle = darkC;
        g.lineWidth = 6;
        g.beginPath();
        g.moveTo(0, -98);
        g.lineTo(0, -134);
        g.stroke();
        paper(g, ell(0, -140, 14, 14), { fill: accentC || '#00f5ff', border: 5, lw: 2.2 });
        // Articulated arms
        [-1, 1].forEach((s) => {
          const arm = new Path2D();
          rr(arm, s * 58 - 12, 22, 24, 52, 10);
          paper(g, arm, { fill: trimC, border: 7, lw: 2.4 });
          paper(g, ell(s * 58, 76, 12, 12), { fill: darkC, border: 5, lw: 2 });
        });
        // Chassis body
        const body = new Path2D();
        rr(body, -52, 14, 104, 84, 20);
        paper(g, body, { fill: baseC, border: 12 });
        const chest = new Path2D();
        rr(chest, -32, 32, 64, 48, 12);
        paper(g, chest, { fill: trimC, border: 5, shadow: false, lw: 2 });
        g.fillStyle = accentC || '#ff4b72';
        g.fill(heart(0, 56, 15));
        // Rounded TV screen head
        [-1, 1].forEach((s) => {
          paper(g, ell(s * 68, -46, 12, 20), { fill: accentC || '#00f5ff', border: 6, lw: 2.2 });
        });
        const head = new Path2D();
        rr(head, -64, -98, 128, 98, 26);
        paper(g, head, { fill: baseC, border: 12 });
        const screen = new Path2D();
        rr(screen, -48, -82, 96, 66, 16);
        paper(g, screen, { fill: '#15192e', border: 4, shadow: false, lw: 2 });
        // Glowing pixel eyes & smile
        g.fillStyle = accentC || '#00f5ff';
        g.beginPath();
        g.arc(-20, -54, 10, 0, TAU);
        g.arc(20, -54, 10, 0, TAU);
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(-23, -57, 4, 0, TAU);
        g.arc(17, -57, 4, 0, TAU);
        g.fill();
        g.strokeStyle = accentC || '#00f5ff';
        g.lineWidth = 4;
        g.lineCap = 'round';
        g.beginPath();
        g.arc(0, -42, 16, 0.15 * Math.PI, 0.85 * Math.PI);
        g.stroke();
      } else if (cut === 'pet_drone') {
        // Hovering mini spherical sci-fi drone bot
        [-1, 1].forEach((s) => {
          const wing = smooth([[s * 42, -16], [s * 102, -38], [s * 96, 18], [s * 44, 12]]);
          paper(g, wing, { fill: darkC, border: 8, lw: 2.6 });
          paper(g, ell(s * 84, -10, 12, 12), { fill: accentC || '#00f5ff', border: 3, shadow: false, lw: 1.8 });
        });
        g.strokeStyle = darkC;
        g.lineWidth = 5;
        g.beginPath();
        g.moveTo(0, -54);
        g.lineTo(0, -96);
        g.stroke();
        paper(g, ell(0, -102, 11, 11), { fill: accentC || '#00f5ff', border: 4, lw: 2 });
        // Spherical chassis
        paper(g, ell(0, 0, 56, 54), { fill: baseC, border: 12 });
        const band = new Path2D();
        rr(band, -50, -16, 100, 32, 14);
        paper(g, band, { fill: '#15192e', border: 5, shadow: false, lw: 2 });
        // Glowing optic eye + digital smile
        paper(g, ell(-18, -1, 12, 12), { fill: accentC || '#00f5ff', border: 3, shadow: false, lw: 1.8 });
        paper(g, ell(18, -1, 12, 12), { fill: accentC || '#00f5ff', border: 3, shadow: false, lw: 1.8 });
        // Mini bottom thruster glow
        const jet = smooth([[-16, 54], [16, 54], [0, 88]]);
        paper(g, jet, { fill: accentC || '#00f5ff', border: 4, shadow: false, lw: 1.8 });
      } else {
        // pet_mecha_cat: cybernetic mecha kitty companion
        const tail = smooth([[38, 86], [108, 76], [120, 14], [92, 0], [86, 52], [36, 62]]);
        paper(g, tail, { fill: darkC, border: 9, lw: 2.6 });
        [-30, 30].forEach((lx) => {
          paper(g, ell(lx, 104, 16, 13), { fill: darkC, border: 7, lw: 2.4 });
        });
        paper(g, ell(0, 60, 48, 52), { fill: baseC, border: 12 });
        paper(g, ell(0, 60, 22, 22), { fill: accentC || '#ff38b8', border: 4, shadow: false, lw: 2 });
        [-1, 1].forEach((s) => {
          const ear = smooth([[s * 24, -74], [s * 62, -124], [s * 68, -62]]);
          paper(g, ear, { fill: darkC, border: 9, lw: 2.8 });
          const inner = smooth([[s * 32, -76], [s * 56, -108], [s * 58, -70]]);
          paper(g, inner, { fill: accentC || '#00f5ff', border: 3, shadow: false, lw: 1.8 });
        });
        const head = ell(0, -34, 62, 52);
        paper(g, head, { fill: baseC, border: 12 });
        const visor = new Path2D();
        rr(visor, -46, -54, 92, 34, 14);
        paper(g, visor, { fill: '#15192e', border: 4, shadow: false, lw: 2 });
        g.fillStyle = accentC || '#00f5ff';
        g.beginPath();
        g.arc(-20, -37, 8, 0, TAU);
        g.arc(20, -37, 8, 0, TAU);
        g.fill();
        bow(g, 0, 14, 19, accentC || '#ff38b8', 0);
      }
    });

    const anchor: [number, number] = isHoverPet ? [772, 920] : [778, 1445];
    return {
      id: bp.id,
      name: bp.name,
      type: cut,
      main,
      anchor,
      head: false,
      fly: spr(380, sprH + 40, 190, sprOy + 20, (g) => {
        ds(g, main, 0, 0);
        tab(g, 0, isHoverPet ? -92 : -152, -90);
      }),
      isAi: bp.isAi,
      blueprint: bp,
    };
  }

  // Default: hat / beanie
  const main = spr(700, 520, 350, 400, (g) => {
    const p = new Path2D();
    p.moveTo(-244, -56);
    p.bezierCurveTo(-252, -196, -136, -300, 6, -304);
    p.bezierCurveTo(150, -300, 244, -206, 244, -60);
    p.quadraticCurveTo(0, -96, -244, -56);
    p.closePath();
    paper(g, p, {
      fill: bp.baseColor,
      tex: (gg) => applyTexture(gg, bp.texture, -250, -310, 500, 270, texD),
    });
    fur(g, -238, 238, -64, 26, bp.trimColor);
    const r = rng(23);
    g.save();
    g.shadowColor = 'rgba(96,62,38,.2)';
    g.shadowBlur = 10;
    g.shadowOffsetY = 6;
    for (let i = 0; i < 8; i++) {
      g.fillStyle = i % 2 === 0 ? bp.trimColor : bp.accentColor;
      g.beginPath();
      g.arc(8 + (r() * 2 - 1) * 22, -306 + (r() * 2 - 1) * 22, 27, 0, TAU);
      g.fill();
    }
    g.restore();
  });
  return {
    id: bp.id,
    name: bp.name,
    type: 'hat',
    main,
    anchor: [540, 555],
    head: true,
    fly: spr(720, 560, 360, 430, (g) => {
      ds(g, main, 0, 0);
      tab(g, 0, -362, -90);
    }),
    isAi: bp.isAi,
    blueprint: bp,
  };
}

export function buildBuiltinTops(): TopSprite[] {
  const specs: {
    n: string;
    base: string;
    dark: string;
    tex: string;
    tk?: string;
    shape: string;
    trim: string;
    motif: string;
    collar: string;
    accent: string;
    style?: GarmentBlueprint['style'];
    sleeve?: GarmentBlueprint['sleeveStyle'];
    belt?: boolean;
    gloss?: boolean;
  }[] = [
    { n: 'Suéter de tricô', base: '#efe0c2', dark: '#dcc59a', tex: 'knit', tk: 'rgba(185,155,105,.55)', shape: 'sweater', trim: 'rib', motif: 'flake', collar: 'rib', accent: '#e6d3ae' },
    { n: 'Casaco vermelho', base: '#d9484f', dark: '#b23840', tex: 'plain', shape: 'coat', trim: 'fur', motif: 'toggles', collar: 'fur', accent: '#fffdf6' },
    { n: 'Blusa + colete', base: '#f6ecd8', dark: '#e6d3ae', tex: 'dots', shape: 'vest', trim: 'scallop', motif: 'laces', collar: 'petal', accent: '#8a5f3c' },
    { n: 'Jaqueta de neve', base: '#6fa3cc', dark: '#54809f', tex: 'quilt', shape: 'sweater', trim: 'rib', motif: 'zip', collar: 'scarf', accent: '#54809f' },
    { n: 'Poncho de lã', base: '#eda73f', dark: '#c77f1d', tex: 'knit', tk: 'rgba(150,95,25,.55)', shape: 'poncho', trim: 'fringe', motif: 'bands', collar: 'rib', accent: '#b23840' },
    { n: 'Cardigã verde', base: '#3e7d5a', dark: '#2e6246', tex: 'knit', tk: 'rgba(18,58,38,.55)', shape: 'sweater', trim: 'rib', motif: 'buttons', collar: 'shirt', accent: '#2e6246' },
    { n: 'Parka rosa', base: '#f2a9a2', dark: '#dd8a86', tex: 'plain', shape: 'coat', trim: 'fur', motif: 'zip', collar: 'hood', accent: '#e79a94' },
    { n: 'Suéter de renas', base: '#f6ecd8', dark: '#e6d3ae', tex: 'fair', shape: 'sweater', trim: 'rib', motif: 'none', collar: 'rib', accent: '#d9484f' },
    { n: 'Vestido floral verão', base: '#ff9db5', dark: '#e07290', tex: 'tropical', shape: 'dress_summer', trim: 'ruffle', motif: 'embroidery', collar: 'petal', accent: '#ffe066', style: 'summer_breeze', sleeve: 'sleeveless', belt: true },
    { n: 'Vestido festa paetês', base: '#d9486b', dark: '#a62646', tex: 'sequin', shape: 'dress_party', trim: 'lace', motif: 'bow', collar: 'none', accent: '#f7c948', style: 'party_glam', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido gala estrela', base: '#6855b5', dark: '#47368c', tex: 'satin', shape: 'dress_gala', trim: 'scallop', motif: 'stars', collar: 'peter_pan', accent: '#f7d560', style: 'romantic_dress', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Capa de chuva amarela', base: '#f5c842', dark: '#d49f1e', tex: 'waterproof', shape: 'raincoat', trim: 'none', motif: 'buttons', collar: 'hood', accent: '#4d8ab3', style: 'rainy_day', sleeve: 'fitted', belt: true, gloss: true },
    { n: 'Regata tropical', base: '#4dc4b2', dark: '#2e9c8c', tex: 'tropical', shape: 'tank_top', trim: 'scallop', motif: 'hearts', collar: 'none', accent: '#ff8a65', style: 'summer_breeze', sleeve: 'sleeveless' },
    { n: 'Vestido Noite Estrelada', base: '#274c8f', dark: '#172e5c', tex: 'oil_paint', shape: 'dress_party', trim: 'scallop', motif: 'stars', collar: 'none', accent: '#f2c14e', style: 'oil_paint', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido Girassóis a Óleo', base: '#e3a83b', dark: '#597a49', tex: 'oil_floral', shape: 'dress_summer', trim: 'ruffle', motif: 'none', collar: 'petal', accent: '#f2c14e', style: 'oil_paint', sleeve: 'sleeveless', belt: true },
    { n: 'Bata de Pintora a Óleo', base: '#f3e6cf', dark: '#d6be96', tex: 'oil_paint', shape: 'artist_smock', trim: 'scallop', motif: 'buttons', collar: 'peter_pan', accent: '#3867b4', style: 'oil_paint', sleeve: 'puffed', belt: false },
    { n: 'Casaco Tela Impressionista', base: '#8c2f48', dark: '#5c1c2f', tex: 'oil_paint', shape: 'coat', trim: 'rib', motif: 'buttons', collar: 'shirt', accent: '#3d808c', style: 'oil_paint', sleeve: 'fitted', belt: true },
    { n: 'Vestido Bruxinha Lua', base: '#4b2a73', dark: '#2c164a', tex: 'halloween', shape: 'witch_dress', trim: 'lace', motif: 'stars', collar: 'peter_pan', accent: '#f58c28', style: 'halloween', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Vestido Abóbora Doce', base: '#eb7824', dark: '#b84a14', tex: 'halloween', shape: 'dress_party', trim: 'lace', motif: 'bow', collar: 'none', accent: '#2c1b47', style: 'halloween', sleeve: 'puffed', belt: true, gloss: true },
    { n: 'Capa Vampira Veludo', base: '#6d1930', dark: '#2a1220', tex: 'velvet', shape: 'cape', trim: 'lace', motif: 'stars', collar: 'petal', accent: '#f58c28', style: 'halloween', sleeve: 'sleeveless' },
    { n: 'Suéter Teia & Morcego', base: '#2a2438', dark: '#171321', tex: 'halloween', shape: 'sweater', trim: 'rib', motif: 'stars', collar: 'rib', accent: '#f58c28', style: 'halloween', sleeve: 'fitted' },
    { n: 'Túnica Escola de Magia', base: '#282342', dark: '#171429', tex: 'magic_stars', shape: 'magic_robe', trim: 'none', motif: 'stars', collar: 'shirt', accent: '#b8283c', style: 'magic_school', sleeve: 'bell', belt: false },
    { n: 'Top Concha de Sereia', base: '#b078e8', dark: '#7a42b8', tex: 'mermaid_scales', shape: 'mermaid_top', trim: 'scallop', motif: 'stars', collar: 'none', accent: '#3dd4cc', style: 'underwater', sleeve: 'sleeveless', gloss: true },
    { n: 'Traje Astronauta Galáxia', base: '#f4f7fc', dark: '#c2d0e6', tex: 'plain', shape: 'space_suit', trim: 'rib', motif: 'bands', collar: 'rib', accent: '#ff5277', style: 'space', sleeve: 'fitted', belt: true, gloss: true },
    { n: 'Vestido Caipira Junino', base: '#e84a5f', dark: '#b3283d', tex: 'patchwork', shape: 'junina_dress', trim: 'lace', motif: 'bow', collar: 'peter_pan', accent: '#f7c948', style: 'festa_junina', sleeve: 'puffed', belt: true },
    { n: 'Jaleco Médica & Cientista', base: '#ffffff', dark: '#dce6f2', tex: 'plain', shape: 'lab_coat', trim: 'none', motif: 'buttons', collar: 'shirt', accent: '#3692c9', style: 'professions', sleeve: 'fitted', belt: false },
    { n: 'Dólmã Chef Confeiteira', base: '#fffaf2', dark: '#e6dcc8', tex: 'plain', shape: 'chef_jacket', trim: 'rib', motif: 'buttons', collar: 'rib', accent: '#d9484f', style: 'professions', sleeve: 'fitted', belt: false },
    { n: 'Corset Steampunk Latão', base: '#f2e0c4', dark: '#6b3e24', tex: 'gears', shape: 'steampunk_corset', trim: 'lace', motif: 'laces', collar: 'petal', accent: '#d49a42', style: 'steampunk', sleeve: 'puffed', belt: true },
    { n: 'Jaqueta Cyberpunk Neon', base: '#1e1938', dark: '#100d24', tex: 'cyber_neon', shape: 'cyber_jacket', trim: 'rib', motif: 'zip', collar: 'turtleneck', accent: '#00f5ff', style: 'cyberpunk', sleeve: 'fitted', belt: true, gloss: true },
    { n: 'Casaco de Bombeira', base: '#d9484f', dark: '#9e262e', tex: 'waterproof', shape: 'firefighter_coat', trim: 'none', motif: 'none', collar: 'shirt', accent: '#ffe14d', style: 'professions', sleeve: 'fitted', belt: false, gloss: true },
    { n: 'Uniforme Policial', base: '#2c4a7a', dark: '#182b4d', tex: 'plain', shape: 'police_uniform', trim: 'none', motif: 'buttons', collar: 'shirt', accent: '#f7c948', style: 'professions', sleeve: 'fitted', belt: true },
    { n: 'Uniforme Piloto de Avião', base: '#1e2845', dark: '#101629', tex: 'plain', shape: 'pilot_jacket', trim: 'none', motif: 'buttons', collar: 'shirt', accent: '#f7c948', style: 'professions', sleeve: 'fitted', belt: false },
    { n: 'Colete Engenheira de Obra', base: '#4a688a', dark: '#2d4561', tex: 'plain', shape: 'engineer_vest', trim: 'none', motif: 'none', collar: 'shirt', accent: '#ff9b26', style: 'professions', sleeve: 'fitted', belt: false },
    { n: 'Blazer Executivo / Prof.', base: '#6e2d45', dark: '#471a2b', tex: 'plain', shape: 'blazer_suit', trim: 'none', motif: 'buttons', collar: 'shirt', accent: '#f2c14e', style: 'professions', sleeve: 'fitted', belt: false },
    { n: 'Armadura Robô Mecha', base: '#b0c2d6', dark: '#546880', tex: 'plain', shape: 'robot_armor', trim: 'rib', motif: 'none', collar: 'turtleneck', accent: '#00f5ff', style: 'robotics', sleeve: 'fitted', belt: true, gloss: true },
  ];

  return specs.map((d, idx) =>
    buildTopFromBlueprint({
      id: `builtin_top_${idx}`,
      name: d.n,
      category: 'top',
      style: d.style || 'cozy_winter',
      description: d.n,
      cut: d.shape as GarmentBlueprint['cut'],
      texture: d.tex as GarmentBlueprint['texture'],
      baseColor: d.base,
      darkColor: d.dark,
      accentColor: d.accent,
      trimColor: d.style === 'oil_paint' ? '#fdf4df' : d.style === 'halloween' ? '#ffe082' : '#fffdf6',
      patternColor:
        d.tex === 'fair'
          ? '#fffdf6'
          : d.tex === 'tropical'
            ? '#ffe066'
            : d.tex === 'oil_paint' || d.tex === 'oil_floral'
              ? '#f7d88a'
              : d.tex === 'halloween'
                ? '#ffe082'
                : d.motif === 'flake'
                  ? '#c94f4f'
                  : '#fff5d6',
      trim: d.trim as GarmentBlueprint['trim'],
      collar: d.collar as GarmentBlueprint['collar'],
      motif: d.motif as GarmentBlueprint['motif'],
      sleeveStyle: d.sleeve || (d.shape === 'vest' ? 'sleeveless' : 'fitted'),
      pockets: d.motif === 'toggles' || d.motif === 'zip' || d.motif === 'buttons',
      belt: Boolean(d.belt),
      gloss: Boolean(d.gloss),
      hemCurve: 0,
      patternScale: 1,
      seed: idx + 11,
      isAi: false,
    })
  );
}

export function buildBuiltinBots(): BotSprite[] {
  const specs: {
    n: string;
    kind: string;
    tex: string;
    base: string;
    dark?: string;
    wb: string;
    hem?: string;
    straps?: string;
    bow?: string;
    motif?: string;
    style?: GarmentBlueprint['style'];
  }[] = [
    { n: 'Saia xadrez', kind: 'skirt', tex: 'plaid', base: '#c94f4f', dark: '#b23840', hem: 'scallop', wb: '#b23840' },
    { n: 'Shorts + suspensórios', kind: 'shorts', tex: 'floral', base: '#9a6d46', dark: '#77502f', straps: 'sus', wb: '#77502f' },
    { n: 'Saia em camadas', kind: 'tier', tex: 'floral', base: '#f8eed8', wb: '#e8d5ae', bow: '#d9484f' },
    { n: 'Calça de neve', kind: 'pants', tex: 'plain', base: '#54719e', dark: '#3a5077', wb: '#3a5077', motif: 'flake' },
    { n: 'Saia de tule rosa', kind: 'tier', tex: 'spark', base: '#f8d3dc', wb: '#d9484f', bow: '#b23840' },
    { n: 'Saia jeans', kind: 'skirt', tex: 'denim', base: '#5d7aa8', dark: '#46608c', hem: 'plain', wb: '#46608c', motif: 'buttons' },
    { n: 'Calça xadrez', kind: 'pants', tex: 'plaid', base: '#c94f4f', dark: '#b23840', wb: '#b23840' },
    { n: 'Legging listrada', kind: 'pants', tex: 'stripe', base: '#f6ecd8', dark: '#d9484f', wb: '#f6ecd8', motif: 'bow' },
    { n: 'Saia longa de lã', kind: 'long', tex: 'fair', base: '#3e7d5a', dark: '#2e6246', wb: '#2e6246', hem: 'fur' },
    { n: 'Jardineira jeans', kind: 'overall', tex: 'denim', base: '#5d7aa8', dark: '#46608c', straps: 'bib', wb: '#46608c', motif: 'hearts' },
    { n: 'Saia tutu festa', kind: 'tutu', tex: 'tulle', base: '#f7a6c4', dark: '#d94879', wb: '#d94879', bow: '#f7c948', style: 'party_glam' },
    { n: 'Shortinho praia', kind: 'beach_shorts', tex: 'gingham', base: '#4dc4b2', dark: '#2e9c8c', wb: '#2e9c8c', bow: '#ff8a65', style: 'summer_breeze' },
    { n: 'Pareô tropical', kind: 'sarong', tex: 'tropical', base: '#ff8a65', dark: '#d95f3b', wb: '#d95f3b', hem: 'fringe', bow: '#ffe066', style: 'summer_breeze' },
    { n: 'Saia Pintura a Óleo', kind: 'skirt', tex: 'oil_paint', base: '#2c5496', dark: '#1c3766', wb: '#1c3766', hem: 'scallop', bow: '#f2c14e', style: 'oil_paint' },
    { n: 'Saia Jardim de Monet', kind: 'pleated', tex: 'oil_floral', base: '#79a88b', dark: '#4c755d', wb: '#4c755d', hem: 'lace', bow: '#f4a2b8', style: 'oil_paint' },
    { n: 'Pantalona Tela Viva', kind: 'wide_pants', tex: 'oil_paint', base: '#3d808c', dark: '#25525b', wb: '#25525b', bow: '#eda73f', style: 'oil_paint' },
    { n: 'Saia Tule Bruxinha', kind: 'tutu', tex: 'tulle', base: '#3d245e', dark: '#1f1033', wb: '#1f1033', bow: '#f58c28', style: 'halloween' },
    { n: 'Saia Listrada Halloween', kind: 'pleated', tex: 'stripe', base: '#eb7824', dark: '#2e1b42', wb: '#2e1b42', bow: '#f7c948', style: 'halloween' },
    { n: 'Saia Teia Encantada', kind: 'tier', tex: 'halloween', base: '#2b1c40', dark: '#180f26', wb: '#180f26', hem: 'lace', bow: '#f58c28', style: 'halloween' },
    { n: 'Saia Pregueada Magia', kind: 'pleated', tex: 'plaid', base: '#3d335c', dark: '#221b38', wb: '#221b38', bow: '#f5c242', style: 'magic_school' },
    { n: 'Cauda de Sereia Escamas', kind: 'mermaid_tail', tex: 'mermaid_scales', base: '#2ec7bf', dark: '#167a7d', wb: '#167a7d', bow: '#b078e8', style: 'underwater' },
    { n: 'Calça Espacial Nebulosa', kind: 'wide_pants', tex: 'galaxy', base: '#2c2266', dark: '#18113d', wb: '#ff5277', bow: '#00e5ff', style: 'space' },
    { n: 'Saia Xadrez Arraial', kind: 'tier', tex: 'patchwork', base: '#f7c948', dark: '#d9484f', wb: '#3e7d5a', hem: 'lace', bow: '#d9484f', style: 'festa_junina' },
    { n: 'Calça Profissões Clássica', kind: 'pants', tex: 'plain', base: '#3675a8', dark: '#224f75', wb: '#224f75', motif: 'buttons', style: 'professions' },
    { n: 'Saia Steampunk Engrenagem', kind: 'tier', tex: 'gears', base: '#78472a', dark: '#4a2915', wb: '#d49a42', hem: 'lace', bow: '#d49a42', style: 'steampunk' },
    { n: 'Saia Cyberpunk Neon', kind: 'cyber_skirt', tex: 'cyber_neon', base: '#1b1636', dark: '#0f0c24', wb: '#00f5ff', bow: '#ff38b8', style: 'cyberpunk' },
  ];

  return specs.map((d, idx) =>
    buildBotFromBlueprint({
      id: `builtin_bot_${idx}`,
      name: d.n,
      category: 'bot',
      style: d.style || 'cozy_winter',
      description: d.n,
      cut: d.kind as GarmentBlueprint['cut'],
      texture: d.tex as GarmentBlueprint['texture'],
      baseColor: d.base,
      darkColor: d.wb,
      accentColor: d.bow || '#eda73f',
      trimColor: d.style === 'halloween' ? '#f58c28' : d.kind === 'tutu' ? '#ffdce8' : d.kind === 'tier' ? (d.tex === 'spark' ? '#f2b8c6' : '#f2e4c4') : '#fffdf6',
      patternColor:
        d.tex === 'stripe'
          ? (d.style === 'halloween' ? '#2e1b42' : '#d9484f')
          : d.tex === 'tropical'
            ? '#ffe066'
            : d.tex === 'oil_paint'
              ? '#f7d88a'
              : d.tex === 'oil_floral'
                ? '#ffd1dc'
                : d.tex === 'halloween'
                  ? '#ffe082'
                  : '#fffdf6',
      trim: (d.hem || 'none') as GarmentBlueprint['trim'],
      collar: 'none',
      motif: (d.motif || (d.bow ? 'bow' : 'none')) as GarmentBlueprint['motif'],
      sleeveStyle: 'fitted',
      pockets: d.motif === 'buttons',
      belt: false,
      gloss: false,
      hemCurve: 0,
      patternScale: 1,
      seed: idx + 21,
      isAi: false,
    })
  );
}

export function buildBuiltinShoes(): ShoeSprite[] {
  const specs: {
    n: string;
    cut: string;
    base: string;
    toe: string;
    sole: string;
    fur?: boolean;
    bow?: boolean;
    laces?: boolean;
    gloss?: boolean;
    motif?: string;
    style?: GarmentBlueprint['style'];
    tex?: GarmentBlueprint['texture'];
  }[] = [
    { n: 'Botas de pelúcia', cut: 'tall_boot', base: '#8a5f3c', toe: '#77502f', sole: '#5f4128', fur: true },
    { n: 'Botas com laços', cut: 'tall_boot', base: '#e8d5ae', toe: '#dcc494', sole: '#8a5f3c', bow: true },
    { n: 'Botas brancas', cut: 'tall_boot', base: '#fffdf6', toe: '#f3ece0', sole: '#54809f', laces: true },
    { n: 'Botas vermelhas', cut: 'tall_boot', base: '#d9484f', toe: '#c43d45', sole: '#6b4a33', fur: true, motif: 'flake' },
    { n: 'Tênis de neve', cut: 'sneaker', base: '#fffdf6', toe: '#f3ece0', sole: '#7fb6d9', laces: true },
    { n: 'Botas de chuva lilás', cut: 'tall_boot', base: '#a678a8', toe: '#96689a', sole: '#7a5280', gloss: true, motif: 'hearts' },
    { n: 'Patins de gelo', cut: 'skate', base: '#fffdf6', toe: '#f3ece0', sole: '#d9484f', laces: true },
    { n: 'Tênis cano alto', cut: 'tall_boot', base: '#d9484f', toe: '#fffdf6', sole: '#fffdf6', laces: true, motif: 'stars' },
    { n: 'Pantufas de coelho', cut: 'slipper', base: '#f8d3dc', toe: '#f8d3dc', sole: '#fffdf6' },
    { n: 'Sandália verão', cut: 'sandal', base: '#ff8a65', toe: '#c97b42', sole: '#ffe066', style: 'summer_breeze' },
    { n: 'Salto de festa', cut: 'heel', base: '#d9486b', toe: '#a62646', sole: '#f7c948', bow: true, gloss: true, style: 'party_glam', tex: 'satin' },
    { n: 'Galocha de chuva', cut: 'rain_boot', base: '#4dc4b2', toe: '#2e9c8c', sole: '#f5c842', gloss: true, motif: 'hearts', style: 'rainy_day', tex: 'waterproof' },
    { n: 'Botinha Pintora a Óleo', cut: 'ankle_boot', base: '#c45b44', toe: '#8c3b2a', sole: '#eda73f', laces: true, style: 'oil_paint', tex: 'oil_paint' },
    { n: 'Salto Galeria Dourada', cut: 'heel', base: '#274c8f', toe: '#193261', sole: '#f2c14e', bow: true, gloss: true, style: 'oil_paint', tex: 'oil_paint' },
    { n: 'Botinha Bruxinha Fivela', cut: 'ankle_boot', base: '#281c36', toe: '#160e20', sole: '#f58c28', bow: true, gloss: true, style: 'halloween', tex: 'velvet' },
    { n: 'Salto Meia-Noite Roxo', cut: 'heel', base: '#582c82', toe: '#381957', sole: '#f58c28', bow: true, gloss: true, style: 'halloween', tex: 'satin' },
    { n: 'Sapato Escola de Magia', cut: 'mary_jane', base: '#382c54', toe: '#231a38', sole: '#f5c242', bow: true, style: 'magic_school', tex: 'velvet' },
    { n: 'Nadadeira Pérola Sereia', cut: 'flippers', base: '#3dd4cc', toe: '#1f8f94', sole: '#b078e8', gloss: true, style: 'underwater', tex: 'mermaid_scales' },
    { n: 'Bota Lunar Espacial', cut: 'space_boot', base: '#eef4fa', toe: '#a8bccc', sole: '#ff5277', gloss: true, style: 'space', tex: 'plain' },
    { n: 'Botinha Couro Arraial', cut: 'ankle_boot', base: '#a65c2e', toe: '#733b18', sole: '#eda73f', laces: true, style: 'festa_junina', tex: 'plain' },
    { n: 'Tênis Conforto Profissões', cut: 'sneaker', base: '#ffffff', toe: '#dce6f2', sole: '#3692c9', laces: true, style: 'professions', tex: 'plain' },
    { n: 'Bota Steampunk Fivelas', cut: 'steampunk_boot', base: '#6b3e24', toe: '#452412', sole: '#d49a42', laces: true, style: 'steampunk', tex: 'gears' },
    { n: 'Bota Plataforma Cyberpunk', cut: 'cyber_boot', base: '#1a1533', toe: '#0c091a', sole: '#00f5ff', gloss: true, style: 'cyberpunk', tex: 'cyber_neon' },
    { n: 'Bota Bombeira / Obra', cut: 'tall_boot', base: '#2c303a', toe: '#181b22', sole: '#ffe14d', gloss: true, style: 'professions', tex: 'waterproof' },
    { n: 'Bota Robô Metálica', cut: 'space_boot', base: '#9ab0c7', toe: '#465870', sole: '#00f5ff', gloss: true, style: 'robotics', tex: 'plain' },
  ];

  return specs.map((d, idx) =>
    buildShoeFromBlueprint({
      id: `builtin_shoe_${idx}`,
      name: d.n,
      category: 'shoe',
      style: d.style || 'cozy_winter',
      description: d.n,
      cut: d.cut as GarmentBlueprint['cut'],
      texture: d.tex || 'plain',
      baseColor: d.base,
      darkColor: d.toe,
      accentColor: d.bow ? (d.style === 'oil_paint' ? '#f2c14e' : d.style === 'halloween' ? '#f58c28' : '#d9484f') : d.sole,
      trimColor: '#fffdf6',
      patternColor: d.style === 'oil_paint' ? '#f7d88a' : d.style === 'halloween' ? '#ffe082' : '#fffdf6',
      trim: d.fur ? 'fur' : 'none',
      collar: 'none',
      motif: (d.motif || (d.bow ? 'bow' : d.laces ? 'laces' : 'none')) as GarmentBlueprint['motif'],
      sleeveStyle: 'fitted',
      pockets: false,
      belt: false,
      gloss: Boolean(d.gloss),
      hemCurve: 0,
      patternScale: 1,
      seed: idx + 31,
      isAi: false,
    })
  );
}

export function buildBuiltinAccs(): AccSprite[] {
  const list: GarmentBlueprint[] = [
    {
      id: 'builtin_acc_0', name: 'Cachecol de tricô', category: 'acc', style: 'cozy_winter', description: 'Cachecol de tricô',
      cut: 'scarf', texture: 'knit', baseColor: '#d9484f', darkColor: '#b23840', accentColor: '#b23840', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'fringe', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 41, isAi: false,
    },
    {
      id: 'builtin_acc_1', name: 'Orelheiras fofinhas', category: 'acc', style: 'cozy_winter', description: 'Orelheiras fofinhas',
      cut: 'muffs', texture: 'plain', baseColor: '#f3ece0', darkColor: '#e2d5c0', accentColor: '#d9484f', trimColor: '#fffdf6',
      patternColor: '#f2a9a2', trim: 'fur', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 42, isAi: false,
    },
    {
      id: 'builtin_acc_2', name: 'Luvas de neve', category: 'acc', style: 'cozy_winter', description: 'Luvas de neve',
      cut: 'mittens', texture: 'plain', baseColor: '#d9484f', darkColor: '#b23840', accentColor: '#fffdf6', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'rib', collar: 'none', motif: 'flake', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 43, isAi: false,
    },
    {
      id: 'builtin_acc_3', name: 'Gorro de pompom', category: 'acc', style: 'cozy_winter', description: 'Gorro de pompom',
      cut: 'hat', texture: 'fair', baseColor: '#3e7d5a', darkColor: '#2e6246', accentColor: '#d9484f', trimColor: '#fffdf6',
      patternColor: '#f6ecd8', trim: 'fur', collar: 'none', motif: 'flake', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 44, isAi: false,
    },
    {
      id: 'builtin_acc_4', name: 'Óculos de esqui', category: 'acc', style: 'cozy_winter', description: 'Óculos de esqui',
      cut: 'goggles', texture: 'plain', baseColor: '#d9484f', darkColor: '#b23840', accentColor: '#7fb6d9', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'fur', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 45, isAi: false,
    },
    {
      id: 'builtin_acc_5', name: 'Tiara festiva', category: 'acc', style: 'cozy_winter', description: 'Tiara festiva',
      cut: 'tiara', texture: 'plain', baseColor: '#8a5f3c', darkColor: '#6b4325', accentColor: '#d9484f', trimColor: '#eda73f',
      patternColor: '#eda73f', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 46, isAi: false,
    },
    {
      id: 'builtin_acc_6', name: 'Cachecol listrado', category: 'acc', style: 'cozy_winter', description: 'Cachecol listrado',
      cut: 'scarf', texture: 'stripe', baseColor: '#7fb6d9', darkColor: '#4d8ab3', accentColor: '#4d8ab3', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'fringe', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 47, isAi: false,
    },
    {
      id: 'builtin_acc_7', name: 'Guarda-chuva colorido', category: 'acc', style: 'rainy_day', description: 'Guarda-chuva colorido',
      cut: 'umbrella', texture: 'waterproof', baseColor: '#4dc4b2', darkColor: '#6b4325', accentColor: '#f5c842', trimColor: '#ff8a65',
      patternColor: '#fffdf6', trim: 'scallop', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 48, isAi: false,
    },
    {
      id: 'builtin_acc_8', name: 'Chapéu de praia', category: 'acc', style: 'summer_breeze', description: 'Chapéu de praia',
      cut: 'sun_hat', texture: 'knit', baseColor: '#f0cfa0', darkColor: '#d4ab72', accentColor: '#ff8a65', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 49, isAi: false,
    },
    {
      id: 'builtin_acc_9', name: 'Óculos de sol', category: 'acc', style: 'summer_breeze', description: 'Óculos de sol',
      cut: 'sunglasses', texture: 'plain', baseColor: '#ff8a65', darkColor: '#3d2842', accentColor: '#7c5c8a', trimColor: '#ffe066',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'hearts', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 50, isAi: false,
    },
    {
      id: 'builtin_acc_10', name: 'Coroa de festa', category: 'acc', style: 'party_glam', description: 'Coroa de festa',
      cut: 'crown', texture: 'satin', baseColor: '#f7c948', darkColor: '#d49d1e', accentColor: '#d9486b', trimColor: '#7fb6d9',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 51, isAi: false,
    },
    {
      id: 'builtin_acc_11', name: 'Coroa de flores', category: 'acc', style: 'romantic_dress', description: 'Coroa de flores',
      cut: 'flower_crown', texture: 'floral', baseColor: '#ff9db5', darkColor: '#649e58', accentColor: '#ffe066', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'embroidery', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 52, isAi: false,
    },
    {
      id: 'builtin_acc_12', name: 'Paleta & Pincéis a Óleo', category: 'acc', style: 'oil_paint', description: 'Paleta artesanal de madeira com tintas a óleo e pincel',
      cut: 'painter_palette', texture: 'oil_paint', baseColor: '#d6a46b', darkColor: '#9b6a37', accentColor: '#3867b4', trimColor: '#fffdf6',
      patternColor: '#f5ddb1', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 53, isAi: false,
    },
    {
      id: 'builtin_acc_13', name: 'Boina Pintora a Óleo', category: 'acc', style: 'oil_paint', description: 'Boina artística em pintura a óleo com pincel',
      cut: 'artist_beret', texture: 'oil_paint', baseColor: '#8c2f48', darkColor: '#5c1c2f', accentColor: '#f2c14e', trimColor: '#fffdf6',
      patternColor: '#f48fb1', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 54, isAi: false,
    },
    {
      id: 'builtin_acc_14', name: 'Coroa Girassóis a Óleo', category: 'acc', style: 'oil_paint', description: 'Coroa de girassóis pintados a óleo',
      cut: 'flower_crown', texture: 'oil_floral', baseColor: '#f2c14e', darkColor: '#597a49', accentColor: '#8c4e20', trimColor: '#ff9800',
      patternColor: '#ffe066', trim: 'none', collar: 'none', motif: 'embroidery', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 55, isAi: false,
    },
    {
      id: 'builtin_acc_15', name: 'Cachecol Noite Estrelada', category: 'acc', style: 'oil_paint', description: 'Cachecol a óleo inspirado em noite estrelada',
      cut: 'scarf', texture: 'oil_paint', baseColor: '#274c8f', darkColor: '#172e5c', accentColor: '#f2c14e', trimColor: '#fffdf6',
      patternColor: '#f7d88a', trim: 'fringe', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 56, isAi: false,
    },
    {
      id: 'builtin_acc_16', name: 'Chapéu de Bruxinha', category: 'acc', style: 'halloween', description: 'Chapéu pontudo de bruxinha com fivela dourada e estrela',
      cut: 'witch_hat', texture: 'halloween', baseColor: '#2c1b47', darkColor: '#170d26', accentColor: '#f58c28', trimColor: '#ffe082',
      patternColor: '#ffe082', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 57, isAi: false,
    },
    {
      id: 'builtin_acc_17', name: 'Orelhas de Gatinha', category: 'acc', style: 'halloween', description: 'Tiara de orelhinhas de gatinha preta com laço abóbora',
      cut: 'cat_ears', texture: 'velvet', baseColor: '#25202d', darkColor: '#120f18', accentColor: '#f58c28', trimColor: '#ffe082',
      patternColor: '#ffe082', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 58, isAi: false,
    },
    {
      id: 'builtin_acc_18', name: 'Balde Abóbora Doces', category: 'acc', style: 'halloween', description: 'Cestinha de abóbora iluminada repleta de docinhos de Halloween',
      cut: 'pumpkin_basket', texture: 'plain', baseColor: '#f27c22', darkColor: '#2c1b47', accentColor: '#3e8a48', trimColor: '#ffe082',
      patternColor: '#ffe082', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 59, isAi: false,
    },
    {
      id: 'builtin_acc_19', name: 'Pet Gatinha Creme', category: 'acc', style: 'kawaii_pastel', description: 'Gatinha de papel fofinha com laço rosa e olhinhos brilhantes',
      cut: 'pet_cat', texture: 'plain', baseColor: '#f7e4cf', darkColor: '#cfa882', accentColor: '#d9486b', trimColor: '#fffdf6',
      patternColor: '#f2a9a2', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 60, isAi: false,
    },
    {
      id: 'builtin_acc_20', name: 'Pet Gatinho Bruxinho', category: 'acc', style: 'halloween', description: 'Gatinho preto de Halloween com olhos dourados e laço abóbora',
      cut: 'pet_cat', texture: 'velvet', baseColor: '#2b2038', darkColor: '#160f20', accentColor: '#f58c28', trimColor: '#ffe0b2',
      patternColor: '#ffe082', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 61, isAi: false,
    },
    {
      id: 'builtin_acc_21', name: 'Pet Cachorrinho Caramelo', category: 'acc', style: 'cozy_winter', description: 'Cachorrinho caramelo com orelhinhas caídas, coleira e pingente de coração',
      cut: 'pet_dog', texture: 'plain', baseColor: '#dfa668', darkColor: '#9e6232', accentColor: '#d9484f', trimColor: '#fff6e8',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'hearts', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 62, isAi: false,
    },
    {
      id: 'builtin_acc_22', name: 'Pet Coelhinho Algodão', category: 'acc', style: 'romantic_dress', description: 'Coelhinho branco de orelhas longas com lacinho delicado',
      cut: 'pet_bunny', texture: 'plain', baseColor: '#fff8f0', darkColor: '#e2cfc2', accentColor: '#f28aa8', trimColor: '#ffffff',
      patternColor: '#f8d3dc', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 63, isAi: false,
    },
    {
      id: 'builtin_acc_23', name: 'Pet Raposinha Floresta', category: 'acc', style: 'vintage_cottage', description: 'Raposinha ruiva de cauda fofa com gola creme e laço verde musgo',
      cut: 'pet_fox', texture: 'plain', baseColor: '#e06c38', darkColor: '#4c261c', accentColor: '#3e7d5a', trimColor: '#fff7ea',
      patternColor: '#fff7ea', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 64, isAi: false,
    },
    {
      id: 'builtin_acc_24', name: 'Pet Corujinha da Lua', category: 'acc', style: 'royal_fantasy', description: 'Corujinha encantada voando ao lado da boneca com penas estreladas',
      cut: 'pet_owl', texture: 'spark', baseColor: '#624b8a', darkColor: '#3c2b5c', accentColor: '#eda73f', trimColor: '#faf0dc',
      patternColor: '#ffe89c', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 65, isAi: false,
    },
    {
      id: 'builtin_acc_25', name: 'Pet Ursinho Teddy', category: 'acc', style: 'cozy_winter', description: 'Ursinho teddy fofo com barriguinha costurada à mão e gravata-borboleta',
      cut: 'pet_bear', texture: 'knit', baseColor: '#c78c59', darkColor: '#8f5a30', accentColor: '#4d8ab3', trimColor: '#f6e7d0',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 66, isAi: false,
    },
    {
      id: 'builtin_acc_26', name: 'Chapéu Escola de Magia', category: 'acc', style: 'magic_school', description: 'Chapéu pontudo azul-astral com faixa bordô e estrelas douradas',
      cut: 'wizard_hat', texture: 'magic_stars', baseColor: '#282342', darkColor: '#171429', accentColor: '#b8283c', trimColor: '#f5c242',
      patternColor: '#fff3c4', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 67, isAi: false,
    },
    {
      id: 'builtin_acc_27', name: 'Varinha Estrela Mágica', category: 'acc', style: 'magic_school', description: 'Varinha mágica brilhante com ponta de estrela dourada',
      cut: 'magic_wand', texture: 'plain', baseColor: '#f5c242', darkColor: '#6b4325', accentColor: '#b8283c', trimColor: '#fffdf6',
      patternColor: '#fff3c4', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 68, isAi: false,
    },
    {
      id: 'builtin_acc_28', name: 'Coroa Conchas de Sereia', category: 'acc', style: 'underwater', description: 'Tiara real de conchas marinhas, pérolas e estrela-do-mar',
      cut: 'mermaid_tiara', texture: 'mermaid_scales', baseColor: '#b078e8', darkColor: '#7a42b8', accentColor: '#3dd4cc', trimColor: '#fffdf6',
      patternColor: '#a6f7ef', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 69, isAi: false,
    },
    {
      id: 'builtin_acc_29', name: 'Pet Cavalo-Marinho Pérola', category: 'acc', style: 'underwater', description: 'Cavalo-marinho flutuante cintilante companheiro do fundo do mar',
      cut: 'pet_seahorse', texture: 'mermaid_scales', baseColor: '#3dd4cc', darkColor: '#1f8f94', accentColor: '#ff9bb8', trimColor: '#fffdf6',
      patternColor: '#a6f7ef', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 70, isAi: false,
    },
    {
      id: 'builtin_acc_30', name: 'Capacete Espacial Cristal', category: 'acc', style: 'space', description: 'Capacete de astronauta com visor transparente e antena espacial',
      cut: 'space_helmet', texture: 'plain', baseColor: '#eef4fa', darkColor: '#687f9c', accentColor: '#ff5277', trimColor: '#ffffff',
      patternColor: '#00e5ff', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 71, isAi: false,
    },
    {
      id: 'builtin_acc_31', name: 'Chapéu de Palha Junino', category: 'acc', style: 'festa_junina', description: 'Chapéu de palha tradicional de Festa Junina com retalhos e laço',
      cut: 'straw_hat_junina', texture: 'knit', baseColor: '#e8c474', darkColor: '#c99b42', accentColor: '#d9484f', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 72, isAi: false,
    },
    {
      id: 'builtin_acc_32', name: 'Estetoscópio Médico', category: 'acc', style: 'professions', description: 'Estetoscópio azul-celeste com disco metálico para médica',
      cut: 'stethoscope', texture: 'plain', baseColor: '#2e7bb3', darkColor: '#1e5278', accentColor: '#d9484f', trimColor: '#ffffff',
      patternColor: '#ffffff', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 73, isAi: false,
    },
    {
      id: 'builtin_acc_33', name: 'Chapéu de Chef Confeiteira', category: 'acc', style: 'professions', description: 'Chapéu fofo e plissado de chef de cozinha com faixa vermelha',
      cut: 'chef_hat', texture: 'stripe', baseColor: '#fffdf6', darkColor: '#e6dcc8', accentColor: '#d9484f', trimColor: '#fffdf6',
      patternColor: '#e6dcc8', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 74, isAi: false,
    },
    {
      id: 'builtin_acc_34', name: 'Cartola Steampunk Óculos', category: 'acc', style: 'steampunk', description: 'Cartola vitoriana com engrenagens douradas e óculos de aviador',
      cut: 'steampunk_hat', texture: 'gears', baseColor: '#6b4325', darkColor: '#452814', accentColor: '#d49a42', trimColor: '#fff8ec',
      patternColor: '#f5d78e', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 75, isAi: false,
    },
    {
      id: 'builtin_acc_35', name: 'Óculos Steampunk Latão', category: 'acc', style: 'steampunk', description: 'Óculos de aviador steampunk em latão e couro na testa',
      cut: 'steampunk_goggles', texture: 'plain', baseColor: '#70d2e8', darkColor: '#5e3920', accentColor: '#d49a42', trimColor: '#fff8ec',
      patternColor: '#fff8ec', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 76, isAi: false,
    },
    {
      id: 'builtin_acc_36', name: 'Visor Holográfico Cyber', category: 'acc', style: 'cyberpunk', description: 'Visor futurista neon ciano & magenta estilo cyberpunk',
      cut: 'cyber_visor', texture: 'cyber_neon', baseColor: '#15122b', darkColor: '#0c091a', accentColor: '#00f5ff', trimColor: '#ff38b8',
      patternColor: '#00f5ff', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 77, isAi: false,
    },
    {
      id: 'builtin_acc_37', name: 'Headset Neon Gatinha', category: 'acc', style: 'cyberpunk', description: 'Fones cyberpunk com orelhinhas iluminadas em neon ciano',
      cut: 'cyber_headphones', texture: 'cyber_neon', baseColor: '#1e1836', darkColor: '#100c24', accentColor: '#00f5ff', trimColor: '#ff38b8',
      patternColor: '#00f5ff', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 78, isAi: false,
    },
    {
      id: 'builtin_acc_38', name: 'Capacete de Bombeira', category: 'acc', style: 'professions', description: 'Capacete vermelho de bombeira com escudo protetor',
      cut: 'firefighter_hat', texture: 'plain', baseColor: '#d9484f', darkColor: '#9e262e', accentColor: '#ffe14d', trimColor: '#fffdf6',
      patternColor: '#ffe14d', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 79, isAi: false,
    },
    {
      id: 'builtin_acc_39', name: 'Quepe Policial', category: 'acc', style: 'professions', description: 'Quepe azul-marinho policial com estrela dourada',
      cut: 'police_hat', texture: 'plain', baseColor: '#2c4a7a', darkColor: '#182b4d', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#f7c948', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 80, isAi: false,
    },
    {
      id: 'builtin_acc_40', name: 'Quepe Piloto de Avião', category: 'acc', style: 'professions', description: 'Quepe de comandante piloto com asas douradas',
      cut: 'pilot_hat', texture: 'plain', baseColor: '#1e2845', darkColor: '#101629', accentColor: '#f7c948', trimColor: '#fffdf6',
      patternColor: '#f7c948', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 81, isAi: false,
    },
    {
      id: 'builtin_acc_41', name: 'Capacete Engenheira', category: 'acc', style: 'professions', description: 'Capacete amarelo de segurança para obra e engenharia',
      cut: 'hard_hat', texture: 'plain', baseColor: '#f7c948', darkColor: '#d49a1e', accentColor: '#ff9b26', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 82, isAi: false,
    },
    {
      id: 'builtin_acc_42', name: 'Câmera Fotógrafa', category: 'acc', style: 'professions', description: 'Câmera fotográfica pendurada no pescoço para repórter/fotógrafa',
      cut: 'camera', texture: 'plain', baseColor: '#2e2b38', darkColor: '#191720', accentColor: '#d9484f', trimColor: '#dfe6ed',
      patternColor: '#dfe6ed', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 83, isAi: false,
    },
    {
      id: 'builtin_acc_43', name: 'Tiara Antena Robô', category: 'acc', style: 'robotics', description: 'Tiara robótica com antenas luminosas e conectores metálicos',
      cut: 'robot_antenna', texture: 'plain', baseColor: '#9ab0c7', darkColor: '#465870', accentColor: '#00f5ff', trimColor: '#ffffff',
      patternColor: '#00f5ff', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 84, isAi: false,
    },
    {
      id: 'builtin_acc_44', name: 'Pet Panda Fofinho', category: 'acc', style: 'kawaii_pastel', description: 'Ursinho panda branco e preto super fofo com lacinho',
      cut: 'pet_panda', texture: 'plain', baseColor: '#fffdf9', darkColor: '#2b262d', accentColor: '#3e7d5a', trimColor: '#fff3e8',
      patternColor: '#fffdf9', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 85, isAi: false,
    },
    {
      id: 'builtin_acc_45', name: 'Pet Unicórnio Mágico', category: 'acc', style: 'royal_fantasy', description: 'Unicórnio pastel encantado com chifre dourado e crina colorida',
      cut: 'pet_unicorn', texture: 'spark', baseColor: '#fff6fb', darkColor: '#c988d6', accentColor: '#ff8ec7', trimColor: '#ffffff',
      patternColor: '#ffe066', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 86, isAi: false,
    },
    {
      id: 'builtin_acc_46', name: 'Pet Dragãozinho Mágico', category: 'acc', style: 'magic_school', description: 'Dragãozinho alado flutuante companheiro de aventuras mágicas',
      cut: 'pet_dragon', texture: 'mermaid_scales', baseColor: '#58b88a', darkColor: '#2c7050', accentColor: '#f5b842', trimColor: '#e8f7d6',
      patternColor: '#f5b842', trim: 'none', collar: 'none', motif: 'stars', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 87, isAi: false,
    },
    {
      id: 'builtin_acc_47', name: 'Pet Pinguim de Cachecol', category: 'acc', style: 'cozy_winter', description: 'Pinguim simpático usando cachecol quentinho de inverno',
      cut: 'pet_penguin', texture: 'plain', baseColor: '#2d3b54', darkColor: '#1a2438', accentColor: '#d9484f', trimColor: '#fffdf8',
      patternColor: '#fffdf8', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 88, isAi: false,
    },
    {
      id: 'builtin_acc_48', name: 'Pet Borboleta Encantada', category: 'acc', style: 'romantic_dress', description: 'Borboleta colorida de papel voando alegremente ao lado da boneca',
      cut: 'pet_butterfly', texture: 'dots', baseColor: '#f279a8', darkColor: '#3d244a', accentColor: '#ffe066', trimColor: '#fffdf6',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 89, isAi: false,
    },
    {
      id: 'builtin_acc_49', name: 'Pet Sapinho Coroado', category: 'acc', style: 'vintage_cottage', description: 'Sapinho sorridente verde com mini coroa dourada e laço',
      cut: 'pet_frog', texture: 'plain', baseColor: '#6ac468', darkColor: '#3d8a3b', accentColor: '#f7c948', trimColor: '#e9f7d4',
      patternColor: '#fffdf6', trim: 'none', collar: 'none', motif: 'bow', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: false, hemCurve: 0, patternScale: 1, seed: 90, isAi: false,
    },
    {
      id: 'builtin_acc_50', name: 'Robôzinho Companheiro', category: 'acc', style: 'robotics', description: 'Robô retrô simpático com tela sorridente, antena e coração luminoso',
      cut: 'pet_robot', texture: 'plain', baseColor: '#9ab0c7', darkColor: '#465870', accentColor: '#00f5ff', trimColor: '#eef4fa',
      patternColor: '#00f5ff', trim: 'none', collar: 'none', motif: 'hearts', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 91, isAi: false,
    },
    {
      id: 'builtin_acc_51', name: 'Mini Robô Drone Flutuante', category: 'acc', style: 'robotics', description: 'Pequeno drone voador futurista com olhinhos LED ciano',
      cut: 'pet_drone', texture: 'plain', baseColor: '#eef4fa', darkColor: '#3b4d6b', accentColor: '#00f5ff', trimColor: '#ffffff',
      patternColor: '#00f5ff', trim: 'none', collar: 'none', motif: 'none', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 92, isAi: false,
    },
    {
      id: 'builtin_acc_52', name: 'Robô Gatinho Cyber', category: 'acc', style: 'robotics', description: 'Gatinho robótico cyber com visor LED e núcleo luminoso',
      cut: 'pet_mecha_cat', texture: 'cyber_neon', baseColor: '#d8e3f0', darkColor: '#252b47', accentColor: '#ff38b8', trimColor: '#ffffff',
      patternColor: '#00f5ff', trim: 'none', collar: 'none', motif: 'hearts', sleeveStyle: 'fitted', pockets: false, belt: false,
      gloss: true, hemCurve: 0, patternScale: 1, seed: 93, isAi: false,
    },
  ];
  return list.map((bp) => buildAccFromBlueprint(bp));
}

// Re-export unused imports guard
export { denim, rib };
