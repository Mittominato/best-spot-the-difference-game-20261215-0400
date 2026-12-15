// Lantern Twins — sanity tests for level data and the pure rules.
// Run: node tests/sanity-test.mjs   (exits non-zero on any failure)

import {
  LEVELS, DIFFICULTIES, PANEL_W, PANEL_H, activeDifferences,
  hitTest, pointsForFind, completionBonus, starsFor, formatTime,
  seededRandom,
} from '../game/src/levels.js';

let checks = 0;
let failures = 0;
function ok(condition, message) {
  checks++;
  if (!condition) {
    failures++;
    console.error('FAIL:', message);
  }
}
function eq(actual, expected, message) {
  ok(actual === expected, `${message} (got ${actual}, want ${expected})`);
}

/* ---- level catalogue shape ---- */
eq(LEVELS.length, 3, 'three levels');
const levelIds = new Set();
for (const level of LEVELS) {
  ok(!levelIds.has(level.id), `level id ${level.id} unique`);
  levelIds.add(level.id);
  eq(level.differences.length, 10, `${level.id} has 10 differences`);
  ok(level.name.length > 3, `${level.id} has a name`);
  ok(typeof level.painter === 'string', `${level.id} names a painter`);

  const diffIds = new Set();
  for (const d of level.differences) {
    ok(!diffIds.has(d.id), `${level.id}/${d.id} unique`);
    diffIds.add(d.id);
    // Inside the picture with room for the ring, fair click radius.
    ok(d.x > 0.03 && d.x < 0.97, `${level.id}/${d.id} x in bounds (${d.x})`);
    ok(d.y > 0.04 && d.y < 0.96, `${level.id}/${d.id} y in bounds (${d.y})`);
    ok(d.r >= 0.05 && d.r <= 0.075, `${level.id}/${d.id} radius fair (${d.r})`);
    ok(d.label.length > 8, `${level.id}/${d.id} has a label`);
  }
  // No two centres so close that a click is ambiguous: centres must
  // be at least 60% of the summed radii apart (aspect-corrected).
  const aspect = PANEL_H / PANEL_W;
  for (let i = 0; i < level.differences.length; i++) {
    for (let j = i + 1; j < level.differences.length; j++) {
      const a = level.differences[i];
      const b = level.differences[j];
      const dist = Math.hypot(a.x - b.x, (a.y - b.y) * aspect);
      ok(dist > (a.r + b.r) * 0.6,
        `${level.id}: ${a.id} vs ${b.id} not overlapping (dist ${dist.toFixed(3)})`);
    }
  }
}

/* ---- difficulty dealing ---- */
for (const [key, diff] of Object.entries(DIFFICULTIES)) {
  for (const level of LEVELS) {
    const active = activeDifferences(level, key);
    eq(active.length, diff.count, `${level.id} ${key} deals ${diff.count}`);
    eq(active[0].id, level.differences[0].id, `${level.id} ${key} starts at first`);
  }
  ok(diff.hearts >= 4 && diff.hints >= 2, `${key} hearts/hints sane`);
}
eq(activeDifferences(LEVELS[0], 'nonsense').length, 8,
  'unknown difficulty falls back to normal');

/* ---- hit testing ---- */
for (const level of LEVELS) {
  const active = activeDifferences(level, 'hard');
  for (const d of active) {
    const hit = hitTest(active, new Set(), d.x, d.y);
    eq(hit && hit.id, d.id, `${level.id}/${d.id} centre click hits itself`);
    // A click near the edge of the radius still counts.
    const edge = hitTest(active, new Set(), d.x + d.r * 0.85, d.y);
    ok(edge !== null, `${level.id}/${d.id} edge click hits something`);
    // Found differences no longer hit.
    const again = hitTest(active, new Set([d.id]), d.x, d.y);
    ok(!again || again.id !== d.id, `${level.id}/${d.id} found diff is spent`);
  }
  // Corners far from every difference miss (unless one lives there).
  for (const [cx, cy] of [[0.01, 0.01], [0.99, 0.01], [0.01, 0.99], [0.99, 0.99]]) {
    const near = active.some((d) =>
      Math.hypot(d.x - cx, (d.y - cy) * (PANEL_H / PANEL_W)) <= d.r);
    if (!near) eq(hitTest(active, new Set(), cx, cy), null,
      `${level.id} corner ${cx},${cy} misses`);
  }
}
// Nearest centre wins between two close differences.
{
  const pair = [
    { id: 'a', x: 0.40, y: 0.50, r: 0.08, label: 'a' },
    { id: 'b', x: 0.48, y: 0.50, r: 0.08, label: 'b' },
  ];
  eq(hitTest(pair, new Set(), 0.455, 0.50).id, 'b', 'nearest centre wins');
  eq(hitTest(pair, new Set(), 0.425, 0.50).id, 'a', 'nearest centre wins (a)');
}

/* ---- scoring ---- */
eq(pointsForFind(0, 30), 100, 'plain find is 100');
eq(pointsForFind(0, 3), 150, 'fast find adds speed bonus');
eq(pointsForFind(0, 9), 125, 'brisk find adds half speed bonus');
eq(pointsForFind(4, 30), 200, 'streak bonus stacks');
eq(pointsForFind(20, 30), 300, 'streak bonus caps');
ok(pointsForFind(3, 30) > pointsForFind(2, 30), 'longer streak pays more');

eq(completionBonus({ heartsLeft: 0, hintsLeft: 0, seconds: 999, parSeconds: 210 }),
  0, 'no bonus when slow and spent');
ok(completionBonus({ heartsLeft: 5, hintsLeft: 3, seconds: 60, parSeconds: 210 }) > 500,
  'clean fast finish pays well');
ok(completionBonus({ heartsLeft: 5, hintsLeft: 3, seconds: 60, parSeconds: 210 }) >
   completionBonus({ heartsLeft: 1, hintsLeft: 0, seconds: 200, parSeconds: 210 }),
  'bonus rewards hearts, hints and pace');

/* ---- stars ---- */
eq(starsFor({ mistakes: 0, hintsUsed: 0, seconds: 90, parSeconds: 210 }), 3,
  'flawless fast run is 3 stars');
eq(starsFor({ mistakes: 2, hintsUsed: 0, seconds: 90, parSeconds: 210 }), 2,
  'two mistakes drop to 2 stars');
eq(starsFor({ mistakes: 0, hintsUsed: 2, seconds: 90, parSeconds: 210 }), 2,
  'two hints drop to 2 stars');
eq(starsFor({ mistakes: 4, hintsUsed: 0, seconds: 90, parSeconds: 210 }), 1,
  'four mistakes is 1 star');
eq(starsFor({ mistakes: 0, hintsUsed: 0, seconds: 500, parSeconds: 210 }), 2,
  'very slow flawless run is 2 stars');

/* ---- formatting and seeded scatter ---- */
eq(formatTime(0), '0:00', 'formatTime zero');
eq(formatTime(74), '1:14', 'formatTime minutes');
eq(formatTime(600), '10:00', 'formatTime ten minutes');
eq(formatTime(-5), '0:00', 'formatTime clamps negatives');
{
  const a = seededRandom(42);
  const b = seededRandom(42);
  const seqA = [a(), a(), a()];
  const seqB = [b(), b(), b()];
  ok(seqA.every((v, i) => v === seqB[i]), 'seededRandom is deterministic');
  ok(seqA.every((v) => v >= 0 && v < 1), 'seededRandom stays in [0,1)');
}

console.log(`sanity: ${checks - failures}/${checks} checks passed`);
if (failures > 0) process.exit(1);
