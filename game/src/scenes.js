// Lantern Twins — the three illustrated scenes, each painted twice.
//
// A painter receives the set of difference ids that are "changed" for
// this copy of the picture. Picture A is painted with an empty set and
// picture B with the active differences, so the twins can only ever
// disagree exactly where levels.js says they do — never by accident.
// All decoration is seeded, so both copies scatter identically.

import {
  W, H, px, py, skyGradient, circle, ellipse, roundedRect, poly, line,
  glow, cloud, stars, bird, pineTree, roundTree, lampPost, house,
  person, signBoard, clockFace, bunting, crate, barrel,
} from './paint.js';
import { seededRandom } from './levels.js';

/* ------------------------------------------------------------------ */
/* 1. Harbour at Dusk                                                  */
/* ------------------------------------------------------------------ */

function paintMoon(ctx, changed) {
  const x = px(0.845), y = py(0.125);
  glow(ctx, x, y, 74, 'rgba(255,240,190,0.5)');
  if (changed.has('moon')) {
    // Picture B: a round harvest moon with craters.
    circle(ctx, x, y, 27, '#ffeeb8');
    circle(ctx, x - 9, y - 6, 6, '#ecd28e');
    circle(ctx, x + 10, y + 8, 7.5, '#ecd28e');
    circle(ctx, x + 4, y - 13, 4.5, '#f2dc9f');
  } else {
    // Picture A: a crescent, cut by an offset sky-coloured disc.
    circle(ctx, x, y, 27, '#ffeeb8');
    circle(ctx, x + 14, y - 7, 23, '#4a3a6e');
  }
}

function paintLighthouse(ctx, changed) {
  const x = px(0.115);
  // Rocky point and foam.
  poly(ctx, [[8, 352], [52, 316], [104, 310], [140, 344], [146, 366], [6, 368]], '#3d4666');
  poly(ctx, [[30, 344], [66, 320], [104, 326], [88, 350], [44, 354]], '#4c5878');
  ellipse(ctx, 76, 368, 74, 8, 'rgba(220,240,255,0.35)');
  // Tapered tower with painted bands.
  const bands = changed.has('lighthouse')
    ? ['#2ec4b6', '#f4ead2', '#2ec4b6', '#f4ead2', '#2ec4b6']
    : ['#e2483d', '#f4ead2', '#e2483d', '#f4ead2', '#e2483d'];
  const topY = 128, baseY = 322;
  for (let i = 0; i < bands.length; i++) {
    const t0 = i / bands.length, t1 = (i + 1) / bands.length;
    const y0 = baseY - (baseY - topY) * t0;
    const y1 = baseY - (baseY - topY) * t1;
    const w0 = 30 - 11 * t0, w1 = 30 - 11 * t1;
    poly(ctx, [[x - w0, y0], [x + w0, y0], [x + w1, y1], [x - w1, y1]], bands[i]);
  }
  // Door, two windows, gallery and lamp room.
  roundedRect(ctx, x - 8, baseY - 34, 16, 34, 7, '#33415f');
  roundedRect(ctx, x - 6, 196, 12, 17, 5, '#ffd98a');
  roundedRect(ctx, x - 6, 252, 12, 17, 5, '#33415f');
  ctx.fillStyle = '#2c3550';
  ctx.fillRect(x - 27, topY - 9, 54, 9);
  for (let i = 0; i < 7; i++) ctx.fillRect(x - 25 + i * 8, topY - 24, 3, 16);
  glow(ctx, x, topY - 38, 58, 'rgba(255,214,120,0.75)');
  roundedRect(ctx, x - 15, topY - 52, 30, 30, 5, '#ffe3a1');
  circle(ctx, x, topY - 37, 8, '#fff7dd');
  poly(ctx, [[x - 20, topY - 52], [x + 20, topY - 52], [x, topY - 76]], '#b23a48');
  // The beam sweeping out over the water.
  const beam = ctx.createLinearGradient(x, topY - 37, 430, 210);
  beam.addColorStop(0, 'rgba(255,232,170,0.34)');
  beam.addColorStop(1, 'rgba(255,232,170,0)');
  ctx.fillStyle = beam;
  poly(ctx, [[x + 12, topY - 46], [440, 196], [440, 248], [x + 12, topY - 28]], beam);
}

function sailBoat(ctx, x, waterY, scale, sailColour, hullColour) {
  // Reflection first, then hull, mast and sails.
  ellipse(ctx, x, waterY + 16 * scale, 58 * scale, 7 * scale, 'rgba(255,190,120,0.25)');
  poly(ctx, [
    [x - 56 * scale, waterY - 16 * scale], [x + 58 * scale, waterY - 16 * scale],
    [x + 40 * scale, waterY + 8 * scale], [x - 36 * scale, waterY + 8 * scale],
  ], hullColour);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillRect(x - 56 * scale, waterY - 19 * scale, 114 * scale, 4 * scale);
  line(ctx, x, waterY - 16 * scale, x, waterY - 128 * scale, '#4a3421', 4 * scale);
  // Main sail and jib.
  poly(ctx, [
    [x + 5 * scale, waterY - 124 * scale], [x + 5 * scale, waterY - 26 * scale],
    [x + 52 * scale, waterY - 26 * scale],
  ], sailColour);
  poly(ctx, [
    [x - 5 * scale, waterY - 118 * scale], [x - 5 * scale, waterY - 26 * scale],
    [x - 44 * scale, waterY - 26 * scale],
  ], '#fdf3da');
  line(ctx, x, waterY - 128 * scale, x + 54 * scale, waterY - 18 * scale, 'rgba(30,30,44,0.55)', 1.6);
  line(ctx, x, waterY - 128 * scale, x - 52 * scale, waterY - 18 * scale, 'rgba(30,30,44,0.55)', 1.6);
  circle(ctx, x + 20 * scale, waterY - 8 * scale, 4.5 * scale, '#ffd98a');
  circle(ctx, x - 18 * scale, waterY - 8 * scale, 4.5 * scale, '#ffd98a');
}

export function paintHarbour(ctx, changed) {
  skyGradient(ctx, [[0, '#2b2a5e'], [0.34, '#5b3a72'], [0.52, '#c65d63'], [0.60, '#f2a65a'], [1, '#f2a65a']]);
  stars(ctx, 41, 46, 120);
  paintMoon(ctx, changed);
  cloud(ctx, 150, 62, 1.05, 'rgba(88,62,110,0.85)');
  cloud(ctx, 330, 44, 0.8, 'rgba(104,70,116,0.8)');
  cloud(ctx, 452, 96, 0.65, 'rgba(150,84,104,0.75)');
  cloud(ctx, 96, 128, 0.6, 'rgba(120,72,108,0.7)');
  // Gulls — one of them only exists in picture B.
  bird(ctx, 238, 96, 1.0, '#2e2a4a');
  bird(ctx, 286, 122, 0.8, '#2e2a4a');
  bird(ctx, 430, 66, 0.9, '#2e2a4a');
  if (changed.has('gull')) bird(ctx, px(0.545), py(0.175), 1.25, '#241f42');

  // Far headland and a distant ship.
  poly(ctx, [[0, 262], [120, 214], [250, 244], [360, 222], [600, 252], [600, 300], [0, 300]], '#453a63');
  poly(ctx, [[150, 252], [196, 252], [188, 262], [158, 262]], '#2e2a4a');
  ctx.fillStyle = '#2e2a4a';
  ctx.fillRect(166, 238, 5, 14);
  circle(ctx, 178, 246, 2.4, '#ffd98a');

  // Harbour houses along the far shore; one window disagrees.
  house(ctx, 352, 268, 66, 78, '#8a5a6e', '#4a3560', [0, 3]);
  house(ctx, px(0.725), 268, 92, 112, '#a8685a', '#503a5e',
    changed.has('window') ? [1, 4, 6] : [1, 6]);
  house(ctx, 522, 268, 74, 88, '#7a6a8e', '#42345c', [2, 4]);
  pineTree(ctx, 300, 272, 74, '#2e4a52', '#38605e');
  pineTree(ctx, 578, 274, 88, '#2e4a52', '#38605e');
  bunting(ctx, 318, 206, 404, 196, ['#ff5d73', '#ffc857', '#2ec4b6', '#fdf3da']);
  bunting(ctx, 478, 192, 562, 202, ['#2ec4b6', '#ff5d73', '#ffc857', '#fdf3da']);

  // Sea with sunset path and wave flecks.
  const sea = ctx.createLinearGradient(0, 262, 0, H);
  sea.addColorStop(0, '#7a4a6e');
  sea.addColorStop(0.25, '#3d4a7d');
  sea.addColorStop(1, '#1d2c52');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 262, W, H - 262);
  const rand = seededRandom(7);
  for (let i = 0; i < 90; i++) {
    const wx = rand() * W;
    const wy = 272 + rand() * 180;
    const len = 8 + rand() * 26;
    ctx.strokeStyle = rand() > 0.72 ? 'rgba(255,190,120,0.5)' : 'rgba(190,220,255,0.32)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.lineTo(wx + len, wy);
    ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    ellipse(ctx, 470 + (rand() - 0.5) * 90, 276 + i * 11, 16 + rand() * 22, 2.6, 'rgba(255,205,130,0.4)');
  }

  paintLighthouse(ctx, changed);

  // Boats: the big sail (its colour is a difference), a flagged
  // fishing boat, and a little rowboat with a lantern.
  sailBoat(ctx, px(0.360), 348, 1.0, changed.has('sail') ? '#2ec4b6' : '#e2483d', '#6e3b2a');
  sailBoat(ctx, px(0.598), 330, 0.62, '#fdf3da', '#33506e');
  // Flag on the fishing boat's mast at the difference point.
  const fx = px(0.598), fy = py(0.495);
  line(ctx, fx, fy + 58, fx, fy - 22, '#4a3421', 3.5);
  if (changed.has('boat-flag')) {
    poly(ctx, [[fx, fy - 22], [fx + 34, fy - 13], [fx, fy - 3]], '#ff5d73');
    circle(ctx, fx + 11, fy - 13, 4, '#fdf3da');
  }
  poly(ctx, [[168, 392], [238, 392], [222, 410], [182, 410]], '#7a4a2e');
  line(ctx, 204, 392, 204, 362, '#4a3421', 3.5);
  glow(ctx, 204, 356, 30, 'rgba(255,205,100,0.6)');
  roundedRect(ctx, 196, 346, 16, 20, 4, '#ffd98a');
  person(ctx, 224, 394, 44, '#33506e', '#ffc857');

  // Buoy bobbing past the pier end; its paint is a difference.
  const bx = px(0.905), by = py(0.855);
  ellipse(ctx, bx, by + 22, 34, 6, 'rgba(220,240,255,0.35)');
  poly(ctx, [[bx - 20, by + 20], [bx + 20, by + 20], [bx + 9, by - 16], [bx - 9, by - 16]],
    changed.has('buoy') ? '#ffc857' : '#e2483d');
  ctx.fillStyle = '#fdf3da';
  ctx.fillRect(bx - 15, by + 2, 30, 8);
  circle(ctx, bx, by - 22, 6, '#ffe3a1');
  glow(ctx, bx, by - 22, 26, 'rgba(255,220,150,0.55)');

  // The pier deck across the foreground.
  ctx.fillStyle = '#6e4a2e';
  ctx.fillRect(0, 400, 518, 70);
  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 ? '#77522f' : '#654327';
    ctx.fillRect(0, 400 + i * 8, 518, 7);
  }
  ctx.strokeStyle = 'rgba(40,24,10,0.6)';
  ctx.lineWidth = 2;
  for (let x = 26; x < 518; x += 52) line(ctx, x, 400, x - 10, 470, 'rgba(40,24,10,0.45)', 2);
  ctx.fillStyle = '#4a3421';
  for (const postX of [36, 150, 286, 420, 506]) ctx.fillRect(postX, 392, 12, 52);
  ellipse(ctx, 512, 448, 26, 6, 'rgba(220,240,255,0.3)');

  // Crates, barrels, rope and nets on the deck.
  const cx = px(0.215), cy = py(0.815);
  crate(ctx, cx - 19, 400 - 17, 34);
  crate(ctx, cx + 17, 400 - 17, 34, '#8f5c2c');
  if (changed.has('crates')) crate(ctx, cx - 1, 400 - 50, 32, '#b07a3e');
  barrel(ctx, 268, 402, 34, 46);
  barrel(ctx, 300, 402, 30, 40, '#7a4c26');
  ctx.beginPath();
  ctx.arc(348, 408, 17, 0, Math.PI * 2);
  ctx.strokeStyle = '#c8a878';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(348, 408, 9, 0, Math.PI * 2);
  ctx.stroke();

  // Lamps, the pier sign, and evening strollers.
  lampPost(ctx, 150, 402, 84, true);
  lampPost(ctx, px(0.802), 402, 84, !changed.has('pier-lamp'));
  signBoard(ctx, px(0.660), py(0.775), 96, 42,
    changed.has('pier-sign') ? 'PIER 9' : 'PIER 7');
  person(ctx, 452, 404, 62, '#b23a48', '#fdf3da');
  person(ctx, 476, 404, 56, '#2e6e6a', null);
  person(ctx, 92, 404, 58, '#e8a13c', '#33506e');
  line(ctx, 104, 372, 138, 396, '#4a3421', 3); // fishing rod
  line(ctx, 138, 396, 138, 424, 'rgba(240,240,230,0.7)', 1.2);
  // Lantern light pooling on the wet planks, foreground clutter.
  ellipse(ctx, 150, 440, 74, 13, 'rgba(255,205,120,0.20)');
  ellipse(ctx, 481, 442, 66, 12, 'rgba(255,205,120,0.16)');
  ellipse(ctx, 320, 452, 96, 11, 'rgba(160,190,235,0.13)');
  barrel(ctx, 34, 474, 52, 66, '#5f3d20');
  roundedRect(ctx, 498, 424, 18, 34, 6, '#33415f');
  ellipse(ctx, 507, 424, 13, 6, '#46588f');
  ctx.beginPath();
  ctx.arc(228, 448, 21, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(200,168,120,0.8)';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(228, 448, 11, 0, Math.PI * 2);
  ctx.stroke();
  // A cat sitting on a post, watching the buoy.
  ellipse(ctx, 512, 386, 13, 9, '#2e2a3e');
  circle(ctx, 503, 376, 8, '#2e2a3e');
  poly(ctx, [[497, 372], [499, 362], [504, 370]], '#2e2a3e');
  poly(ctx, [[505, 370], [510, 362], [511, 372]], '#2e2a3e');
  ctx.beginPath();
  ctx.arc(524, 382, 9, Math.PI * 0.9, Math.PI * 1.9);
  ctx.strokeStyle = '#2e2a3e';
  ctx.lineWidth = 4;
  ctx.stroke();
}

/* ------------------------------------------------------------------ */
/* 2. The Glass Greenhouse                                             */
/* ------------------------------------------------------------------ */

function leaf(ctx, x, y, len, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(len * 0.5, -len * 0.22, len, 0);
  ctx.quadraticCurveTo(len * 0.5, len * 0.22, 0, 0);
  ctx.fillStyle = colour;
  ctx.fill();
  line(ctx, 2, 0, len - 3, 0, 'rgba(20,60,30,0.45)', 1.6);
  ctx.restore();
}

function pottedPlant(ctx, x, groundY, scale, potColour, leafDark, leafLight, seed) {
  const rand = seededRandom(seed);
  poly(ctx, [
    [x - 26 * scale, groundY - 34 * scale], [x + 26 * scale, groundY - 34 * scale],
    [x + 19 * scale, groundY], [x - 19 * scale, groundY],
  ], potColour);
  roundedRect(ctx, x - 29 * scale, groundY - 42 * scale, 58 * scale, 11 * scale, 4, potColour);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(x - 29 * scale, groundY - 34 * scale, 58 * scale, 4 * scale);
  for (let i = 0; i < 9; i++) {
    const angle = -Math.PI / 2 + (rand() - 0.5) * 1.9;
    leaf(ctx, x, groundY - 40 * scale, (44 + rand() * 40) * scale, angle,
      i % 2 ? leafLight : leafDark);
  }
}

function flowerHead(ctx, x, y, r, petal, centre) {
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ellipse(ctx, x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72,
      r * 0.52, r * 0.34, petal, a);
  }
  circle(ctx, x, y, r * 0.42, centre);
  circle(ctx, x - r * 0.12, y - r * 0.12, r * 0.13, 'rgba(255,255,255,0.5)');
}

function hangingLantern(ctx, x, topY, drop, lit) {
  line(ctx, x, topY, x, topY + drop, 'rgba(60,50,40,0.8)', 2);
  const y = topY + drop + 16;
  if (lit) glow(ctx, x, y, 46, 'rgba(255,205,100,0.6)');
  roundedRect(ctx, x - 13, y - 16, 26, 32, 9, lit ? '#ffd98a' : '#9aa3b5');
  ctx.strokeStyle = '#6e4a2e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(x - 13, y - 16, 26, 32, 9);
  ctx.stroke();
  line(ctx, x - 13, y, x + 13, y, 'rgba(110,74,46,0.7)', 2);
  poly(ctx, [[x - 15, y - 16], [x + 15, y - 16], [x, y - 27]], '#6e4a2e');
  return y;
}

export function paintGreenhouse(ctx, changed) {
  // Warm glasshouse light: pale sky through the panes, green depths.
  skyGradient(ctx, [[0, '#a8d8c8'], [0.45, '#6fb08a'], [1, '#35684a']]);
  // Distant garden shapes behind the glass.
  ellipse(ctx, 90, 250, 130, 90, 'rgba(44,104,68,0.65)');
  ellipse(ctx, 520, 230, 140, 100, 'rgba(40,98,62,0.65)');
  ellipse(ctx, 310, 190, 150, 80, 'rgba(120,180,140,0.45)');
  roundTree(ctx, 66, 330, 190, 'rgba(46,100,66,0.75)', 'rgba(66,130,84,0.75)');
  roundTree(ctx, 548, 336, 210, 'rgba(46,100,66,0.75)', 'rgba(66,130,84,0.75)');

  // The arched glass roof and its ribs.
  ctx.beginPath();
  ctx.moveTo(26, 470);
  ctx.lineTo(26, 210);
  ctx.quadraticCurveTo(30, 60, 300, 34);
  ctx.quadraticCurveTo(570, 60, 574, 210);
  ctx.lineTo(574, 470);
  ctx.closePath();
  ctx.fillStyle = 'rgba(220,245,235,0.20)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52,84,66,0.9)';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.lineWidth = 3.5;
  for (const rx of [118, 208, 300, 392, 482]) {
    ctx.beginPath();
    ctx.moveTo(rx, 470);
    ctx.lineTo(rx, 150 - Math.abs(rx - 300) * 0.28);
    ctx.quadraticCurveTo(rx + (300 - rx) * 0.22, 52, 300, 36);
    ctx.strokeStyle = 'rgba(52,84,66,0.55)';
    ctx.stroke();
  }
  for (const ry of [128, 214, 308]) {
    ctx.beginPath();
    ctx.moveTo(28, ry + 26);
    ctx.quadraticCurveTo(300, ry - 34, 572, ry + 26);
    ctx.strokeStyle = 'rgba(52,84,66,0.4)';
    ctx.stroke();
  }
  // Sun shafts slanting through the panes.
  for (const sx of [120, 300, 460]) {
    poly(ctx, [[sx, 40], [sx + 64, 40], [sx - 30, 470], [sx - 110, 470]],
      'rgba(255,246,200,0.13)');
  }

  // Clock high on the central rib; its hands are a difference.
  const clockX = px(0.500), clockY = py(0.175);
  line(ctx, clockX, 36, clockX, clockY - 30, 'rgba(52,84,66,0.9)', 5);
  if (changed.has('glass-clock')) clockFace(ctx, clockX, clockY, 27, 4, 35);
  else clockFace(ctx, clockX, clockY, 27, 10, 10);

  // Hanging lanterns and trailing vines.
  hangingLantern(ctx, 128, 84, 46, true);
  hangingLantern(ctx, px(0.680), 70, 14, !changed.has('lantern'));
  hangingLantern(ctx, 500, 96, 52, true);
  const vineRand = seededRandom(23);
  for (const vx of [70, 252, 452, 540]) {
    ctx.beginPath();
    ctx.moveTo(vx, 60 + vineRand() * 40);
    ctx.quadraticCurveTo(vx + 16, 150, vx - 6, 224 + vineRand() * 50);
    ctx.strokeStyle = 'rgba(46,110,66,0.85)';
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 7; i++) {
      leaf(ctx, vx + (vineRand() - 0.5) * 22, 96 + i * 24 + vineRand() * 10,
        20 + vineRand() * 12, vineRand() * Math.PI * 2, i % 2 ? '#3f9e5f' : '#2e7d4f');
    }
  }

  // Stone floor with a checkered path to the back door.
  ctx.fillStyle = '#7d8b74';
  ctx.fillRect(0, 392, W, 78);
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      ctx.fillStyle = (row + col) % 2 ? '#8b9a80' : '#74846a';
      ctx.fillRect(col * 60 + (row % 2) * 30 - 30, 392 + row * 26, 58, 24);
    }
  }
  poly(ctx, [[262, 470], [338, 470], [318, 392], [282, 392]], '#c9b48a');
  ctx.strokeStyle = 'rgba(90,74,50,0.6)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const y = 392 + i * 20;
    line(ctx, 282 - i * 5, y, 318 + i * 5, y, 'rgba(90,74,50,0.6)', 2);
  }
  // Back door with a round window.
  roundedRect(ctx, 272, 292, 56, 102, 24, '#4a6e52');
  circle(ctx, 300, 326, 15, '#d8efdc');
  circle(ctx, 318, 356, 4, '#ffc857');

  // Big monstera leaves filling the middle distance.
  for (const [lx, ly, flip] of [[168, 268, 1], [436, 258, -1], [96, 210, 1], [512, 300, -1]]) {
    for (let i = 0; i < 6; i++) {
      leaf(ctx, lx, ly + 46, 62 - i * 6,
        -Math.PI / 2 + flip * (0.25 + i * 0.34), i % 2 ? '#2e8d54' : '#23703f');
    }
  }
  // Hanging baskets with trailing flowers.
  for (const hx of [212, 392]) {
    line(ctx, hx, 92, hx, 150, 'rgba(60,50,40,0.8)', 2);
    poly(ctx, [[hx - 24, 150], [hx + 24, 150], [hx + 15, 174], [hx - 15, 174]], '#9e4a6e');
    for (let i = 0; i < 7; i++) {
      leaf(ctx, hx, 150, 30, -Math.PI / 2 + (i - 3) * 0.42, i % 2 ? '#3f9e5f' : '#2e7d4f');
    }
    circle(ctx, hx - 14, 142, 5, '#ff8fab');
    circle(ctx, hx + 12, 138, 5, '#ffc857');
    circle(ctx, hx, 134, 5, '#ff8fab');
  }

  // Benches of seedlings either side of the path.
  for (const benchX of [52, 392]) {
    ctx.fillStyle = '#7a4a2e';
    ctx.fillRect(benchX, 352, 156, 10);
    ctx.fillRect(benchX + 8, 362, 10, 32);
    ctx.fillRect(benchX + 138, 362, 10, 32);
    for (let i = 0; i < 4; i++) {
      pottedPlant(ctx, benchX + 24 + i * 38, 352, 0.42,
        ['#c96f4a', '#4a7d9e', '#c9a13c', '#9e4a6e'][i], '#2e7d4f', '#46b06a', benchX + i * 13);
    }
  }

  // The butterfly, mid-flutter over the ferns; its wings disagree.
  const bx = px(0.295), by = py(0.295);
  const wing = changed.has('butterfly') ? '#ff8c42' : '#7a5fd0';
  const wingTip = changed.has('butterfly') ? '#c94f30' : '#4a3a9e';
  ellipse(ctx, bx - 17, by - 10, 19, 12, wing, -0.55);
  ellipse(ctx, bx + 17, by - 10, 19, 12, wing, 0.55);
  ellipse(ctx, bx - 14, by + 9, 14, 9, wingTip, 0.5);
  ellipse(ctx, bx + 14, by + 9, 14, 9, wingTip, -0.5);
  circle(ctx, bx - 20, by - 13, 4, '#fdf3da');
  circle(ctx, bx + 20, by - 13, 4, '#fdf3da');
  ellipse(ctx, bx, by, 4.5, 15, '#33302a');
  line(ctx, bx, by - 13, bx - 11, by - 26, '#33302a', 2);
  line(ctx, bx, by - 13, bx + 11, by - 26, '#33302a', 2);
  circle(ctx, bx - 12, by - 27, 3, '#33302a');
  circle(ctx, bx + 12, by - 27, 3, '#33302a');

  // A branch with a bird that only visits picture B.
  ctx.beginPath();
  ctx.moveTo(574, 150);
  ctx.quadraticCurveTo(500, 176, px(0.780), py(0.385) + 16);
  ctx.strokeStyle = '#5a3d24';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    leaf(ctx, 500 + i * 13, 168 + (i % 3) * 9, 24, -0.4 + i * 0.24, i % 2 ? '#3f9e5f' : '#2e7d4f');
  }
  if (changed.has('bird')) {
    const gx = px(0.780), gy = py(0.385);
    ellipse(ctx, gx, gy, 17, 12, '#3a7bd5', -0.25);
    circle(ctx, gx + 15, gy - 9, 9, '#4a90e2');
    poly(ctx, [[gx + 22, gy - 10], [gx + 33, gy - 6], [gx + 22, gy - 3]], '#f2a65a');
    circle(ctx, gx + 17, gy - 11, 2.4, '#1c2438');
    ellipse(ctx, gx - 3, gy - 2, 11, 6.5, '#2a5da8', -0.35);
    poly(ctx, [[gx - 15, gy + 2], [gx - 32, gy + 12], [gx - 13, gy + 10]], '#2a5da8');
    ellipse(ctx, gx + 4, gy + 6, 10, 6, '#fdf3da', -0.2);
    line(ctx, gx + 2, gy + 11, gx + 2, gy + 18, '#8a5a2e', 2.4);
    line(ctx, gx + 9, gy + 11, gx + 9, gy + 18, '#8a5a2e', 2.4);
  }

  // Foreground giants: the big bloom, orchid, ferns and palms.
  const bigX = px(0.175), bigY = py(0.665);
  line(ctx, bigX, 452, bigX, bigY + 18, '#2e7d4f', 7);
  leaf(ctx, bigX, 420, 58, Math.PI * 0.92, '#2e7d4f');
  leaf(ctx, bigX, 434, 52, Math.PI * 0.08, '#3f9e5f');
  flowerHead(ctx, bigX, bigY, 34,
    changed.has('big-flower') ? '#ff5d73' : '#8a5fd0', '#ffc857');
  flowerHead(ctx, 52, 366, 19, '#f2a6c0', '#fdf3da');
  line(ctx, 52, 440, 52, 382, '#2e7d4f', 5);

  const orchidX = px(0.620), orchidY = py(0.610);
  pottedPlant(ctx, orchidX, 452, 0.95, '#4a7d9e', '#2e7d4f', '#46b06a', 99);
  ctx.beginPath();
  ctx.moveTo(orchidX, 420);
  ctx.quadraticCurveTo(orchidX + 6, 340, orchidX - 4, orchidY + 26);
  ctx.strokeStyle = '#2e7d4f';
  ctx.lineWidth = 4;
  ctx.stroke();
  flowerHead(ctx, orchidX - 16, orchidY + 30, 15, '#f2a6c0', '#b23a6e');
  flowerHead(ctx, orchidX + 17, orchidY + 42, 14, '#f2a6c0', '#b23a6e');
  if (changed.has('orchid')) flowerHead(ctx, orchidX, orchidY, 19, '#ff7ba9', '#b23a6e');
  else circle(ctx, orchidX, orchidY, 7, '#9e6e8a');

  pottedPlant(ctx, 238, 458, 1.05, '#c96f4a', '#256b42', '#3f9e5f', 55);
  pottedPlant(ctx, 540, 456, 1.0, '#9e4a6e', '#256b42', '#46b06a', 71);
  // Fern fronds along the front edge.
  const fernRand = seededRandom(31);
  for (let i = 0; i < 26; i++) {
    const fx = 14 + i * 23 + fernRand() * 8;
    leaf(ctx, fx, 472, 34 + fernRand() * 30, -Math.PI / 2 + (fernRand() - 0.5) * 1.1,
      i % 2 ? '#2e8d54' : '#23703f');
  }

  // Mushroom cluster by the path; picture B grows a third cap.
  const mx = px(0.375), my = py(0.855);
  function mushroom(x, y, s, cap) {
    roundedRect(ctx, x - 5 * s, y - 16 * s, 10 * s, 18 * s, 4, '#f2e4c8');
    ctx.beginPath();
    ctx.arc(x, y - 14 * s, 16 * s, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fillStyle = cap;
    ctx.fill();
    circle(ctx, x - 6 * s, y - 22 * s, 2.6 * s, '#fdf3da');
    circle(ctx, x + 5 * s, y - 18 * s, 2 * s, '#fdf3da');
  }
  mushroom(mx - 20, my + 24, 1.05, '#e2483d');
  mushroom(mx + 18, my + 26, 0.8, '#f28c42');
  if (changed.has('mushrooms')) mushroom(mx, my + 6, 1.25, '#e2483d');

  // The fern sign, watering can, gardener and the frog.
  signBoard(ctx, px(0.520), py(0.795), 104, 40,
    changed.has('fern-sign') ? 'FERNS 9' : 'FERNS 4', '#4a6e52', '#eaf6df');
  const wx = px(0.820), wy = py(0.775);
  const canColour = changed.has('watering') ? '#e2483d' : '#2e8d9e';
  roundedRect(ctx, wx - 24, wy - 8, 48, 38, 9, canColour);
  poly(ctx, [[wx - 24, wy + 6], [wx - 52, wy - 16], [wx - 44, wy - 24], [wx - 18, wy - 4]], canColour);
  ellipse(ctx, wx - 50, wy - 21, 9, 6, canColour, -0.6);
  ctx.beginPath();
  ctx.arc(wx + 24, wy + 8, 17, -Math.PI / 2, Math.PI / 2);
  ctx.strokeStyle = canColour;
  ctx.lineWidth = 6;
  ctx.stroke();
  line(ctx, wx - 8, wy - 8, wx - 8, wy - 22, canColour, 6);
  ellipse(ctx, wx, wy + 34, 30, 5, 'rgba(30,60,40,0.35)');

  person(ctx, 452, 452, 86, '#e8a13c', '#4a7d3c');
  line(ctx, 466, 414, 492, 440, '#5a3d24', 4); // trowel handle
  poly(ctx, [[492, 440], [502, 452], [488, 450]], '#9aa3b5');

  if (!changed.has('frog')) {
    const gx = px(0.095), gy = py(0.875);
    ellipse(ctx, gx, gy + 14, 26, 7, 'rgba(30,60,40,0.35)');
    ellipse(ctx, gx, gy, 22, 15, '#46b06a');
    ellipse(ctx, gx, gy + 6, 14, 8, '#d8efc8');
    circle(ctx, gx - 11, gy - 13, 7, '#46b06a');
    circle(ctx, gx + 11, gy - 13, 7, '#46b06a');
    circle(ctx, gx - 11, gy - 14, 3.4, '#fdf3da');
    circle(ctx, gx + 11, gy - 14, 3.4, '#fdf3da');
    circle(ctx, gx - 11, gy - 14, 1.8, '#1c2438');
    circle(ctx, gx + 11, gy - 14, 1.8, '#1c2438');
    ctx.beginPath();
    ctx.arc(gx, gy - 2, 10, Math.PI * 0.15, Math.PI * 0.85);
    ctx.strokeStyle = '#256b42';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ellipse(ctx, gx - 22, gy + 10, 10, 5, '#3f9e5f', 0.4);
    ellipse(ctx, gx + 22, gy + 10, 10, 5, '#3f9e5f', -0.4);
  }
  // Small flowers sprinkled in the beds, identical in both copies.
  const bedRand = seededRandom(87);
  for (let i = 0; i < 30; i++) {
    const fx = 20 + bedRand() * 560;
    const fy = 398 + bedRand() * 58;
    if (Math.abs(fx - 300) < 46) continue;
    circle(ctx, fx, fy, 3.4, ['#ff8fab', '#ffc857', '#fdf3da', '#c39bd3'][i % 4]);
    circle(ctx, fx, fy, 1.4, '#8a5a12');
  }
}

/* ------------------------------------------------------------------ */
/* 3. Mountain Village Market                                          */
/* ------------------------------------------------------------------ */

function mountain(ctx, points, rock, snowLine) {
  poly(ctx, points, rock);
  // Snow cap hugging the highest point.
  let peak = points[0];
  for (const p of points) if (p[1] < peak[1]) peak = p;
  poly(ctx, [
    [peak[0] - 34, peak[1] + snowLine], [peak[0] - 12, peak[1] + snowLine - 12],
    [peak[0], peak[1] + snowLine + 4], [peak[0] + 14, peak[1] + snowLine - 10],
    [peak[0] + 36, peak[1] + snowLine + 2], [peak[0], peak[1]],
  ], '#fdf6ec');
}

function marketStall(ctx, x, groundY, w, awningA, awningB, goods) {
  // Counter and legs.
  ctx.fillStyle = '#7a4a2e';
  ctx.fillRect(x - w / 2, groundY - 44, w, 12);
  ctx.fillRect(x - w / 2 + 6, groundY - 32, 9, 32);
  ctx.fillRect(x + w / 2 - 15, groundY - 32, 9, 32);
  ctx.fillStyle = '#8f5c34';
  ctx.fillRect(x - w / 2 + 4, groundY - 32, w - 8, 22);
  // Goods: heaped bowls of colour along the counter.
  const rand = seededRandom(Math.round(x));
  for (let i = 0; i < goods.length; i++) {
    const gx = x - w / 2 + (i + 0.5) * (w / goods.length);
    poly(ctx, [[gx - 17, groundY - 44], [gx + 17, groundY - 44], [gx + 11, groundY - 34], [gx - 11, groundY - 34]], '#5a3d24');
    for (let j = 0; j < 7; j++) {
      circle(ctx, gx + (rand() - 0.5) * 24, groundY - 48 - rand() * 9, 5.2, goods[i]);
    }
  }
  // Posts and the striped, scalloped awning.
  line(ctx, x - w / 2 + 4, groundY - 44, x - w / 2 + 4, groundY - 118, '#5a3d24', 6);
  line(ctx, x + w / 2 - 4, groundY - 44, x + w / 2 - 4, groundY - 118, '#5a3d24', 6);
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const sx = x - w / 2 - 8 + i * ((w + 16) / stripes);
    const sw = (w + 16) / stripes;
    poly(ctx, [
      [sx, groundY - 108], [sx + sw, groundY - 108],
      [sx + sw - 6, groundY - 140], [sx + 6, groundY - 140],
    ], i % 2 ? awningB : awningA);
    ctx.beginPath();
    ctx.arc(sx + sw / 2, groundY - 108, sw / 2, 0, Math.PI);
    ctx.fillStyle = i % 2 ? awningB : awningA;
    ctx.fill();
  }
  line(ctx, x - w / 2 - 8, groundY - 140, x + w / 2 + 8, groundY - 140, 'rgba(60,40,20,0.55)', 3);
}

export function paintMarket(ctx, changed) {
  skyGradient(ctx, [[0, '#7ec8e8'], [0.42, '#bfe6f2'], [0.62, '#fdf0d0'], [1, '#fdf0d0']]);
  // Morning sun and drifting clouds.
  glow(ctx, 74, 58, 66, 'rgba(255,230,150,0.8)');
  circle(ctx, 74, 58, 26, '#ffe9a8');
  circle(ctx, 74, 58, 20, '#fff3c4');
  cloud(ctx, 210, 52, 0.95, 'rgba(255,255,255,0.92)');
  cloud(ctx, 420, 38, 0.75, 'rgba(255,255,255,0.9)');
  cloud(ctx, 548, 108, 0.6, 'rgba(255,255,255,0.85)');
  bird(ctx, 150, 104, 0.85, '#4a6e8e');
  bird(ctx, 196, 124, 0.7, '#4a6e8e');

  // The escaped balloon, only in picture B.
  if (changed.has('balloon')) {
    const bx = px(0.880), by = py(0.155);
    ctx.beginPath();
    ctx.moveTo(bx, by + 30);
    ctx.quadraticCurveTo(bx - 10, by + 52, bx + 4, by + 74);
    ctx.strokeStyle = 'rgba(70,60,50,0.8)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ellipse(ctx, bx, by, 21, 26, '#ff5d73');
    ellipse(ctx, bx - 7, by - 9, 7, 11, 'rgba(255,255,255,0.55)', -0.4);
    poly(ctx, [[bx - 5, by + 25], [bx + 5, by + 25], [bx, by + 33]], '#c22b42');
  }

  // Snowy peaks and green foothills.
  mountain(ctx, [[-30, 300], [110, 108], [230, 300]], '#7a8bb0', 52);
  mountain(ctx, [[330, 300], [478, 84], [630, 300]], '#6e80a8', 58);
  mountain(ctx, [[150, 300], [300, 150], [450, 300]], '#8a9cc0', 40);
  poly(ctx, [[0, 320], [140, 252], [300, 306], [460, 256], [600, 312], [600, 380], [0, 380]], '#5d9e6a');
  poly(ctx, [[0, 348], [180, 300], [380, 342], [600, 306], [600, 400], [0, 400]], '#4c8a58');
  pineTree(ctx, 44, 330, 96, '#2e6e46', '#3a8a58');
  pineTree(ctx, 566, 336, 110, '#2e6e46', '#3a8a58');
  pineTree(ctx, 96, 344, 70, '#2e6e46', '#3a8a58');
  pineTree(ctx, 516, 348, 66, '#2e6e46', '#3a8a58');

  // Village houses; the left chimney's smoke is a difference.
  house(ctx, px(0.160), 330, 96, 92, '#f2dfc0', '#b23a48', []);
  ctx.fillStyle = '#8a6a52';
  ctx.fillRect(px(0.160) + 24, 330 - 92 - 44, 15, 34);
  if (!changed.has('smoke')) {
    const sx = px(0.160) + 31, sy = py(0.270);
    ellipse(ctx, sx, sy + 26, 11, 8, 'rgba(255,255,255,0.85)');
    ellipse(ctx, sx + 9, sy + 8, 15, 11, 'rgba(255,255,255,0.8)');
    ellipse(ctx, sx + 22, sy - 14, 19, 13, 'rgba(255,255,255,0.7)');
    ellipse(ctx, sx + 38, sy - 34, 23, 15, 'rgba(255,255,255,0.55)');
  }
  house(ctx, 452, 332, 88, 84, '#f6e8d4', '#3a6e8e', []);
  // The curtained window on the right house.
  const curtX = px(0.800), curtY = py(0.460);
  ctx.fillStyle = '#5a3d24';
  ctx.fillRect(curtX - 19, curtY - 24, 38, 48);
  ctx.fillStyle = '#cfe8f2';
  ctx.fillRect(curtX - 15, curtY - 20, 30, 40);
  const curtain = changed.has('curtains') ? '#2ec4b6' : '#e2483d';
  poly(ctx, [[curtX - 15, curtY - 20], [curtX - 2, curtY - 20], [curtX - 12, curtY + 20], [curtX - 15, curtY + 20]], curtain);
  poly(ctx, [[curtX + 15, curtY - 20], [curtX + 2, curtY - 20], [curtX + 12, curtY + 20], [curtX + 15, curtY + 20]], curtain);
  ctx.fillStyle = '#c96f4a';
  ctx.fillRect(curtX - 21, curtY + 24, 42, 9);
  for (let i = 0; i < 5; i++) circle(ctx, curtX - 15 + i * 8, curtY + 22, 4.4, ['#ff8fab', '#ffc857'][i % 2]);

  // The clock tower in the middle; its time is a difference.
  const tx = px(0.500);
  ctx.fillStyle = '#e8d8bc';
  ctx.fillRect(tx - 34, 168, 68, 164);
  ctx.fillStyle = 'rgba(120,90,60,0.25)';
  for (let i = 0; i < 6; i++) ctx.fillRect(tx - 34, 196 + i * 24, 68, 3);
  poly(ctx, [[tx - 44, 172], [tx + 44, 172], [tx, 104]], '#b23a48');
  line(ctx, tx, 104, tx, 78, '#5a3d24', 4);
  poly(ctx, [[tx, 78], [tx + 30, 86], [tx, 95]], '#ffc857');
  if (changed.has('tower-clock')) clockFace(ctx, tx, py(0.195), 27, 7, 25);
  else clockFace(ctx, tx, py(0.195), 27, 9, 5);
  roundedRect(ctx, tx - 13, 262, 26, 42, 12, '#4a3421');
  roundedRect(ctx, tx - 9, 196, 18, 26, 8, '#7ec8e8');
  circle(ctx, tx, 158, 5, '#ffc857');

  // Cobbled square.
  ctx.fillStyle = '#cbb894';
  ctx.fillRect(0, 376, W, 94);
  const cobble = seededRandom(19);
  for (let i = 0; i < 130; i++) {
    ellipse(ctx, cobble() * W, 382 + cobble() * 82, 11 + cobble() * 13, 5 + cobble() * 4,
      cobble() > 0.5 ? 'rgba(160,138,104,0.55)' : 'rgba(226,208,172,0.6)');
  }
  ellipse(ctx, 300, 436, 210, 26, 'rgba(120,96,64,0.18)');

  // Festival bunting from the tower to both sides; one flag differs.
  const flagColours = ['#ff5d73', '#ffc857', '#2ec4b6', '#7a5fd0', '#ff8c42',
    '#2ec4b6', '#ffc857', '#ff5d73', '#7a5fd0'];
  if (changed.has('banner')) flagColours[2] = '#2e8d54';
  bunting(ctx, tx + 30, 150, 566, 208, ['#ff5d73'], flagColours);
  bunting(ctx, tx - 30, 150, 40, 214, ['#ff5d73', '#ffc857', '#2ec4b6', '#7a5fd0']);

  // The two stalls. The left awning and the apple pile disagree.
  marketStall(ctx, px(0.200), 448, 168,
    changed.has('awning') ? '#2e8d9e' : '#e2483d', '#fdf3da',
    ['#f28c42', '#e2483d', '#ffc857']);
  marketStall(ctx, 462, 448, 164, '#3a6e8e', '#fdf3da',
    ['#7a5fd0', '#46b06a', '#ff8fab']);
  // Apple crate in front of the left stall.
  const ax = px(0.360), ay = py(0.735);
  crate(ctx, ax, ay + 34, 62, '#a06a34');
  const appleColour = changed.has('apples') ? '#8fd14f' : '#e2483d';
  const appleRand = seededRandom(53);
  for (let i = 0; i < 11; i++) {
    const gx = ax - 22 + (i % 4) * 15 + appleRand() * 5;
    const gy = ay + 8 - Math.floor(i / 4) * 13;
    circle(ctx, gx, gy, 8.5, appleColour);
    leaf(ctx, gx + 2, gy - 8, 10, -0.7, '#2e8d54');
    circle(ctx, gx - 3, gy - 3, 2.4, 'rgba(255,255,255,0.6)');
  }
  // Bread and cheese on the right, plus the price sign.
  signBoard(ctx, px(0.640), py(0.695), 82, 38,
    changed.has('price-sign') ? '8 coins' : '5 coins', '#5a3d24', '#ffe9bd');

  // Barrels by the tower door; one rolls away in picture B.
  const bx = px(0.520), by = py(0.835);
  barrel(ctx, bx - 30, by + 38, 36, 48);
  if (!changed.has('barrels')) barrel(ctx, bx + 8, by + 40, 38, 52, '#7a4c26');
  barrel(ctx, bx + 44, by + 38, 34, 44);
  crate(ctx, 96, 438, 40);
  crate(ctx, 96, 400, 36, '#8f5c2c');

  // Shoppers, a busker with a lute, and a child with a pinwheel.
  person(ctx, 196, 452, 84, '#7a5fd0', '#ffc857');
  person(ctx, 408, 454, 88, '#2e6e6a', '#e2483d');
  person(ctx, 500, 450, 80, '#e8a13c', null);
  person(ctx, 140, 456, 62, '#b23a48', '#fdf3da');
  ellipse(ctx, 330, 420, 17, 21, '#b07a3e', 0.5); // lute body
  line(ctx, 342, 404, 358, 384, '#7a4a22', 5);
  circle(ctx, 330, 420, 6, '#7a4a22');
  line(ctx, 252, 424, 252, 392, '#5a3d24', 3);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    poly(ctx, [[252, 388],
      [252 + Math.cos(a) * 17, 388 + Math.sin(a) * 17],
      [252 + Math.cos(a + 0.7) * 9, 388 + Math.sin(a + 0.7) * 9]],
      ['#ff5d73', '#ffc857', '#2ec4b6'][i % 3]);
  }
  circle(ctx, 252, 388, 3.4, '#5a3d24');

  // The market cat on a crate — present in A, gone in B.
  if (!changed.has('cat')) {
    const gx = px(0.860), gy = py(0.815);
    crate(ctx, gx, gy + 34, 54, '#8f5c2c');
    ellipse(ctx, gx, gy + 2, 21, 13, '#e8913c');
    circle(ctx, gx - 17, gy - 10, 12, '#e8913c');
    poly(ctx, [[gx - 27, gy - 16], [gx - 25, gy - 28], [gx - 17, gy - 19]], '#e8913c');
    poly(ctx, [[gx - 13, gy - 20], [gx - 8, gy - 30], [gx - 5, gy - 18]], '#e8913c');
    circle(ctx, gx - 21, gy - 11, 2.2, '#1c2438');
    circle(ctx, gx - 13, gy - 11, 2.2, '#1c2438');
    poly(ctx, [[gx - 18, gy - 6], [gx - 15, gy - 6], [gx - 16.5, gy - 3]], '#c25a6e');
    ctx.strokeStyle = '#c9742c';
    ctx.lineWidth = 4;
    for (const off of [-4, 5, 13]) {
      ctx.beginPath();
      ctx.moveTo(gx + off, gy - 9);
      ctx.quadraticCurveTo(gx + off + 3, gy, gx + off, gy + 10);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(gx + 26, gy - 4, 14, Math.PI * 0.7, Math.PI * 1.75);
    ctx.strokeStyle = '#e8913c';
    ctx.lineWidth = 6;
    ctx.stroke();
    ellipse(ctx, gx - 12, gy + 14, 9, 5, '#f2a65a');
    ellipse(ctx, gx + 10, gy + 14, 9, 5, '#f2a65a');
  } else {
    crate(ctx, px(0.860), py(0.815) + 34, 54, '#8f5c2c');
  }

  // Flower boxes and bunting poles finish the square.
  lampPost(ctx, 36, 452, 96, false);
  lampPost(ctx, 570, 452, 96, false);
  const bedRand = seededRandom(97);
  for (let i = 0; i < 24; i++) {
    const fx = 16 + bedRand() * 568;
    const fy = 452 + bedRand() * 14;
    circle(ctx, fx, fy, 3.6, ['#ff8fab', '#ffc857', '#fdf3da', '#e2483d'][i % 4]);
  }
}

/* ------------------------------------------------------------------ */

const PAINTERS = {
  paintHarbour,
  paintGreenhouse,
  paintMarket,
};

/** Paint one copy of a level: `changedIds` empty for A, active for B. */
export function paintScene(ctx, level, changedIds) {
  ctx.save();
  ctx.clearRect(0, 0, W, H);
  PAINTERS[level.painter](ctx, changedIds);
  ctx.restore();
}
