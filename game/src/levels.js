// Lantern Twins — level catalogue and the pure rules of the hunt.
//
// Every level is one illustrated scene painted twice. The two paintings
// share all geometry; they disagree only at the difference points listed
// here. Coordinates are normalised to the picture (0..1 across, 0..1
// down) so hit-testing, markers, hints and the magnifier all speak the
// same language whatever size the canvas is displayed at. `r` is the
// generous click radius, also normalised to picture width.
//
// Difficulty simply deals more of the level's differences: Easy plays
// the first five, Normal the first eight, Hard all ten. The order below
// is deliberate — the early differences are the big, friendly ones and
// the later ones are the sneaky small print.

export const PANEL_W = 600;
export const PANEL_H = 470;

export const DIFFICULTIES = {
  easy:   { label: 'Easy',   count: 5,  hearts: 6, hints: 4, parSeconds: 150 },
  normal: { label: 'Normal', count: 8,  hearts: 5, hints: 3, parSeconds: 210 },
  hard:   { label: 'Hard',   count: 10, hearts: 4, hints: 2, parSeconds: 270 },
};

function diff(id, x, y, r, label) { return { id, x, y, r, label }; }

export const LEVELS = [
  {
    id: 'harbour',
    name: 'Harbour at Dusk',
    subtitle: 'Lighthouse, fishing boats and the last light',
    painter: 'paintHarbour',
    differences: [
      diff('moon',        0.845, 0.125, 0.058, 'The moon changed its face'),
      diff('sail',        0.360, 0.600, 0.070, 'The big sail changed colour'),
      diff('pier-sign',   0.660, 0.775, 0.062, 'The pier number is different'),
      diff('boat-flag',   0.598, 0.495, 0.052, 'A flag appeared on the mast'),
      diff('gull',        0.545, 0.175, 0.052, 'An extra gull joined the sky'),
      diff('lighthouse',  0.115, 0.340, 0.062, 'The lighthouse stripes changed'),
      diff('pier-lamp',   0.802, 0.655, 0.052, 'A pier lamp went out'),
      diff('crates',      0.215, 0.815, 0.062, 'The crate stack grew'),
      diff('window',      0.725, 0.420, 0.052, 'A harbour window lit up'),
      diff('buoy',        0.905, 0.855, 0.052, 'The buoy changed colour'),
    ],
  },
  {
    id: 'greenhouse',
    name: 'The Glass Greenhouse',
    subtitle: 'Ferns, orchids and one very smug frog',
    painter: 'paintGreenhouse',
    differences: [
      diff('butterfly',   0.295, 0.295, 0.058, 'The butterfly changed colour'),
      diff('lantern',     0.680, 0.215, 0.055, 'A hanging lantern went out'),
      diff('big-flower',  0.175, 0.665, 0.065, 'The big bloom changed colour'),
      diff('fern-sign',   0.520, 0.795, 0.062, 'The fern sign number changed'),
      diff('watering',    0.820, 0.775, 0.062, 'The watering can changed colour'),
      diff('bird',        0.780, 0.385, 0.055, 'A bird landed on the branch'),
      diff('mushrooms',   0.375, 0.830, 0.058, 'The mushroom cluster grew'),
      diff('glass-clock', 0.500, 0.175, 0.055, 'The greenhouse clock moved'),
      diff('orchid',      0.620, 0.610, 0.058, 'The orchid opened a new bloom'),
      diff('frog',        0.095, 0.875, 0.052, 'The frog hopped away'),
    ],
  },
  {
    id: 'market',
    name: 'Mountain Village Market',
    subtitle: 'Stalls, banners and the tower clock',
    painter: 'paintMarket',
    differences: [
      diff('tower-clock', 0.500, 0.195, 0.058, 'The tower clock tells another time'),
      diff('awning',      0.200, 0.690, 0.068, 'The stall awning changed colour'),
      diff('banner',      0.660, 0.385, 0.058, 'A banner flag changed colour'),
      diff('cat',         0.860, 0.815, 0.058, 'The market cat wandered off'),
      diff('apples',      0.360, 0.700, 0.062, 'The apple pile changed colour'),
      diff('smoke',       0.230, 0.310, 0.058, 'The chimney stopped smoking'),
      diff('price-sign',  0.640, 0.695, 0.058, 'The price sign changed'),
      diff('balloon',     0.880, 0.155, 0.055, 'A balloon escaped into the sky'),
      diff('barrels',     0.520, 0.855, 0.058, 'A barrel rolled away'),
      diff('curtains',    0.785, 0.560, 0.055, 'The curtains changed colour'),
    ],
  },
];

export function levelById(id) {
  return LEVELS.find((l) => l.id === id) || LEVELS[0];
}

/** The differences in play for a level at a difficulty. */
export function activeDifferences(level, difficultyKey) {
  const d = DIFFICULTIES[difficultyKey] || DIFFICULTIES.normal;
  return level.differences.slice(0, d.count);
}

/**
 * Which unfound difference (if any) a click at normalised (x, y) hits.
 * The nearest centre wins when radii overlap, so a click between two
 * close differences credits the one the player plainly meant. Aspect
 * correction keeps the radius circular on a 600x470 picture.
 */
export function hitTest(differences, foundIds, x, y) {
  const aspect = PANEL_H / PANEL_W;
  let best = null;
  let bestDist = Infinity;
  for (const d of differences) {
    if (foundIds.has(d.id)) continue;
    const dx = x - d.x;
    const dy = (y - d.y) * aspect;
    const dist = Math.hypot(dx, dy);
    if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
  }
  return best;
}

/** Points for a find: base, streak bonus, and a small speed bonus. */
export function pointsForFind(streak, secondsSinceLastFind) {
  const base = 100;
  const streakBonus = Math.min(streak, 8) * 25;
  const speedBonus = secondsSinceLastFind <= 6 ? 50
    : secondsSinceLastFind <= 12 ? 25 : 0;
  return base + streakBonus + speedBonus;
}

/** End-of-level bonus: leftover hearts, hints and time under par. */
export function completionBonus({ heartsLeft, hintsLeft, seconds, parSeconds }) {
  const timeBonus = Math.max(0, parSeconds - seconds) * 2;
  return heartsLeft * 75 + hintsLeft * 40 + timeBonus;
}

/** 1–3 stars from accuracy first, then pace. */
export function starsFor({ mistakes, hintsUsed, seconds, parSeconds }) {
  let stars = 3;
  if (mistakes >= 2 || hintsUsed >= 2) stars = 2;
  if (mistakes >= 4 || (mistakes >= 2 && hintsUsed >= 2)) stars = 1;
  if (stars === 3 && seconds > parSeconds * 1.6) stars = 2;
  return stars;
}

export function formatTime(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

/** Deterministic little PRNG so decorative scatter never flickers. */
export function seededRandom(seed) {
  let state = seed >>> 0;
  return function next() {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
