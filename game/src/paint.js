// Lantern Twins — shared canvas painting kit.
//
// Small, composable brushes the three scene painters build with: sky
// gradients, clouds, trees, lamps, houses, people, signs. Everything is
// drawn in picture pixels on a 600x470 canvas; scene painters convert
// the normalised difference coordinates from levels.js with px()/py().

import { PANEL_W, PANEL_H, seededRandom } from './levels.js';

export const W = PANEL_W;
export const H = PANEL_H;
export const px = (x) => x * W;
export const py = (y) => y * H;

export function skyGradient(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

export function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, fill, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function roundedRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function poly(ctx, points, fill) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, stroke, width = 2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A soft radial glow, the lantern light everything is named for. */
export function glow(ctx, x, y, r, colour) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, colour);
  g.addColorStop(1, 'rgba(255,200,87,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function cloud(ctx, x, y, scale, fill) {
  ellipse(ctx, x, y, 34 * scale, 13 * scale, fill);
  ellipse(ctx, x - 22 * scale, y + 4 * scale, 22 * scale, 10 * scale, fill);
  ellipse(ctx, x + 24 * scale, y + 4 * scale, 24 * scale, 11 * scale, fill);
  ellipse(ctx, x + 2 * scale, y - 8 * scale, 20 * scale, 12 * scale, fill);
}

export function stars(ctx, seed, count, maxY, colour = 'rgba(255,246,214,0.9)') {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = rand() * maxY;
    const r = 0.8 + rand() * 1.5;
    circle(ctx, x, y, r, colour);
  }
}

export function bird(ctx, x, y, scale, colour) {
  ctx.beginPath();
  ctx.arc(x - 7 * scale, y, 7 * scale, Math.PI * 1.12, Math.PI * 1.92);
  ctx.arc(x + 7 * scale, y, 7 * scale, Math.PI * 1.08, Math.PI * 1.88);
  ctx.strokeStyle = colour;
  ctx.lineWidth = 2.2 * scale;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function pineTree(ctx, x, groundY, h, dark, light) {
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(x - 3, groundY - h * 0.16, 6, h * 0.16);
  for (let i = 0; i < 3; i++) {
    const wHalf = h * (0.30 - i * 0.07);
    const baseY = groundY - h * (0.12 + i * 0.26);
    const tipY = baseY - h * 0.42;
    poly(ctx, [[x - wHalf, baseY], [x + wHalf, baseY], [x, tipY]], i % 2 ? light : dark);
  }
}

export function roundTree(ctx, x, groundY, h, dark, light, fruit = null) {
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x, groundY);
  ctx.quadraticCurveTo(x + 4, groundY - h * 0.4, x, groundY - h * 0.62);
  ctx.stroke();
  const cy = groundY - h * 0.78;
  circle(ctx, x, cy, h * 0.30, dark);
  circle(ctx, x - h * 0.22, cy + h * 0.10, h * 0.21, dark);
  circle(ctx, x + h * 0.22, cy + h * 0.10, h * 0.21, light);
  circle(ctx, x - h * 0.08, cy - h * 0.14, h * 0.19, light);
  if (fruit) {
    const rand = seededRandom(Math.round(x * 7 + h));
    for (let i = 0; i < 9; i++) {
      circle(ctx, x + (rand() - 0.5) * h * 0.52, cy + (rand() - 0.4) * h * 0.42, 3.2, fruit);
    }
  }
}

/** A street lamp; `lit` false leaves a cold grey bulb. */
export function lampPost(ctx, x, groundY, h, lit = true) {
  line(ctx, x, groundY, x, groundY - h, '#2c3550', 5);
  line(ctx, x - 9, groundY, x + 9, groundY, '#2c3550', 5);
  const bulbY = groundY - h - 8;
  if (lit) glow(ctx, x, bulbY, 42, 'rgba(255,205,100,0.55)');
  poly(ctx, [[x - 11, bulbY - 8], [x + 11, bulbY - 8], [x + 7, bulbY + 12], [x - 7, bulbY + 12]],
    lit ? '#ffd98a' : '#8b93a8');
  poly(ctx, [[x - 13, bulbY - 8], [x + 13, bulbY - 8], [x, bulbY - 19]], '#2c3550');
  circle(ctx, x, bulbY - 20, 3, '#2c3550');
  return bulbY;
}

/** A little house with a pitched roof and a grid of windows. */
export function house(ctx, x, groundY, w, h, wall, roof, litWindows = []) {
  ctx.fillStyle = wall;
  ctx.fillRect(x - w / 2, groundY - h, w, h);
  poly(ctx, [[x - w / 2 - 7, groundY - h], [x + w / 2 + 7, groundY - h], [x, groundY - h - w * 0.42]], roof);
  ctx.fillStyle = 'rgba(0,0,0,0.16)';
  ctx.fillRect(x - w / 2, groundY - 7, w, 7);
  const cols = Math.max(1, Math.round(w / 34));
  const rows = Math.max(1, Math.round(h / 42));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = x - w / 2 + (c + 0.5) * (w / cols) - 7;
      const wy = groundY - h + 12 + r * ((h - 24) / rows);
      const lit = litWindows.includes(r * cols + c);
      ctx.fillStyle = lit ? '#ffd98a' : '#33415f';
      ctx.fillRect(wx, wy, 14, 18);
      ctx.strokeStyle = 'rgba(20,26,46,0.65)';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, wy, 14, 18);
      line(ctx, wx + 7, wy, wx + 7, wy + 18, 'rgba(20,26,46,0.5)', 1.4);
    }
  }
}

/** A simple standing figure, read by coat and hat colour. */
export function person(ctx, x, groundY, h, coat, hat = null, skin = '#e8b48c') {
  const headR = h * 0.11;
  const headY = groundY - h + headR;
  line(ctx, x - h * 0.07, groundY, x - h * 0.04, groundY - h * 0.42, '#2e3550', h * 0.075);
  line(ctx, x + h * 0.07, groundY, x + h * 0.04, groundY - h * 0.42, '#2e3550', h * 0.075);
  poly(ctx, [
    [x - h * 0.15, groundY - h * 0.36], [x + h * 0.15, groundY - h * 0.36],
    [x + h * 0.11, groundY - h * 0.78], [x - h * 0.11, groundY - h * 0.78],
  ], coat);
  line(ctx, x - h * 0.12, groundY - h * 0.72, x - h * 0.20, groundY - h * 0.44, coat, h * 0.07);
  line(ctx, x + h * 0.12, groundY - h * 0.72, x + h * 0.20, groundY - h * 0.44, coat, h * 0.07);
  circle(ctx, x, headY, headR, skin);
  if (hat) {
    ellipse(ctx, x, headY - headR * 0.55, headR * 1.5, headR * 0.42, hat);
    roundedRect(ctx, x - headR * 0.85, headY - headR * 1.7, headR * 1.7, headR * 1.25, 3, hat);
  } else {
    ctx.beginPath();
    ctx.arc(x, headY - 1, headR, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#4a3120';
    ctx.fill();
  }
}

/** A wooden sign board with centred text — numbers love to change. */
export function signBoard(ctx, x, y, w, h, text, board = '#7a4a22', ink = '#ffe9bd') {
  line(ctx, x - w * 0.32, y + h / 2, x - w * 0.32, y + h / 2 + 26, '#5a3d24', 6);
  line(ctx, x + w * 0.32, y + h / 2, x + w * 0.32, y + h / 2 + 26, '#5a3d24', 6);
  roundedRect(ctx, x - w / 2, y - h / 2, w, h, 7, board);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x - w / 2 + 3, y - h / 2 + 3, w - 6, h - 6, 5);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `900 ${Math.round(h * 0.52)}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
}

/** A round wall clock; hour/minute are plain numbers. */
export function clockFace(ctx, x, y, r, hour, minute) {
  circle(ctx, x, y, r + 4, '#5a3d24');
  circle(ctx, x, y, r, '#fdf6e0');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circle(ctx, x + Math.sin(a) * r * 0.8, y - Math.cos(a) * r * 0.8, i % 3 === 0 ? 2.6 : 1.4, '#5a4a30');
  }
  const ha = ((hour % 12) + minute / 60) / 12 * Math.PI * 2;
  const ma = minute / 60 * Math.PI * 2;
  line(ctx, x, y, x + Math.sin(ha) * r * 0.52, y - Math.cos(ha) * r * 0.52, '#33302a', 4);
  line(ctx, x, y, x + Math.sin(ma) * r * 0.78, y - Math.cos(ma) * r * 0.78, '#33302a', 2.6);
  circle(ctx, x, y, 3, '#b23a48');
}

/** Triangular bunting strung between two points, sagging in the middle. */
export function bunting(ctx, x1, y1, x2, y2, colours, flagColours = null) {
  const sag = 26;
  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2 + sag;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo(midX, midY + sag * 0.4, x2, y2);
  ctx.strokeStyle = 'rgba(40,34,28,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  const n = 9;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const bx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * midX + t * t * x2;
    const by = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (midY + sag * 0.4) + t * t * y2;
    const colour = (flagColours && flagColours[i]) || colours[i % colours.length];
    poly(ctx, [[bx - 9, by], [bx + 9, by], [bx, by + 20]], colour);
  }
}

export function crate(ctx, x, y, s, fill = '#a06a34') {
  ctx.fillStyle = fill;
  ctx.fillRect(x - s / 2, y - s / 2, s, s);
  ctx.strokeStyle = 'rgba(70,42,16,0.8)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(x - s / 2 + 2, y - s / 2 + 2, s - 4, s - 4);
  line(ctx, x - s / 2 + 2, y - s / 2 + 2, x + s / 2 - 2, y + s / 2 - 2, 'rgba(70,42,16,0.55)', 2);
  line(ctx, x + s / 2 - 2, y - s / 2 + 2, x - s / 2 + 2, y + s / 2 - 2, 'rgba(70,42,16,0.55)', 2);
}

export function barrel(ctx, x, groundY, w, h, fill = '#8a5a2e') {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, groundY);
  ctx.quadraticCurveTo(x - w * 0.62, groundY - h / 2, x - w / 2, groundY - h);
  ctx.lineTo(x + w / 2, groundY - h);
  ctx.quadraticCurveTo(x + w * 0.62, groundY - h / 2, x + w / 2, groundY);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ellipse(ctx, x, groundY - h, w / 2, 5, '#c08a4a');
  ctx.strokeStyle = 'rgba(50,32,14,0.75)';
  ctx.lineWidth = 3;
  for (const t of [0.22, 0.55, 0.85]) {
    ctx.beginPath();
    ctx.moveTo(x - w * 0.56, groundY - h * t);
    ctx.quadraticCurveTo(x, groundY - h * t + 4, x + w * 0.56, groundY - h * t);
    ctx.stroke();
  }
}
