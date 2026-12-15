// Lantern Twins — game state, input, markers and the render loop.
//
// The two pictures are painted once per level onto offscreen canvases
// (picture A unchanged, picture B with the active differences). Each
// animation frame then composites: base picture, found rings on BOTH
// panels, hint pulse, wrong-click crosses, keyboard crosshair and the
// magnifier lens. Clicking either panel marks the same difference.

import {
  LEVELS, DIFFICULTIES, PANEL_W, PANEL_H, levelById, activeDifferences,
  hitTest, pointsForFind, completionBonus, starsFor, formatTime,
} from './levels.js';
import { paintScene } from './scenes.js';
import {
  playFind, playMistake, playHint, playAlready, playWin, playLose,
  playClick, setSoundEnabled, soundEnabled, unlockAudio,
} from './audio.js';

const SAVE_KEY = 'lantern-twins-progress-v1';

function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) return { stars: {}, best: {}, unlocked: 1, ...JSON.parse(raw) };
  } catch { /* private mode: play without saving */ }
  return { stars: {}, best: {}, unlocked: 1 };
}

export function createGame(doc = document) {
  const el = (id) => doc.getElementById(id);
  const canvasA = el('panelA');
  const canvasB = el('panelB');
  const panels = [
    { canvas: canvasA, ctx: canvasA.getContext('2d'), wrap: el('wrapA'), side: 'A' },
    { canvas: canvasB, ctx: canvasB.getContext('2d'), wrap: el('wrapB'), side: 'B' },
  ];
  const baseA = doc.createElement('canvas');
  const baseB = doc.createElement('canvas');
  baseA.width = baseB.width = PANEL_W;
  baseA.height = baseB.height = PANEL_H;

  const progress = loadProgress();
  const state = {
    levelIndex: 0,
    difficulty: 'normal',
    differences: [],
    found: new Set(),
    hearts: 5,
    hints: 3,
    hintsUsed: 0,
    mistakes: 0,
    clicks: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    seconds: 0,
    lastFindAt: 0,
    playing: false,
    paused: false,
    over: false,
    hintId: null,
    hintUntil: 0,
    wrongMarks: [],       // {x, y, side, until}
    foundAt: new Map(),   // id -> timestamp, for the pop animation
    crosshair: { x: 0.5, y: 0.5, visible: false },
    lens: { on: false, side: null, x: 0.5, y: 0.5 },
    toastUntil: 0,
  };

  function saveProgress() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(progress)); } catch { /* ignore */ }
  }

  function level() { return LEVELS[state.levelIndex]; }
  function remaining() { return state.differences.length - state.found.size; }

  /* ---------------- level setup ---------------- */

  function startLevel(index, difficulty = state.difficulty) {
    state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    state.difficulty = difficulty;
    const diff = DIFFICULTIES[difficulty];
    state.differences = activeDifferences(level(), difficulty);
    state.found = new Set();
    state.foundAt = new Map();
    state.hearts = diff.hearts;
    state.hints = diff.hints;
    state.hintsUsed = 0;
    state.mistakes = 0;
    state.clicks = 0;
    state.score = 0;
    state.streak = 0;
    state.bestStreak = 0;
    state.seconds = 0;
    state.lastFindAt = 0;
    state.playing = true;
    state.paused = false;
    state.over = false;
    state.hintId = null;
    state.wrongMarks = [];
    state.crosshair.visible = false;

    paintScene(baseA.getContext('2d'), level(), new Set());
    paintScene(baseB.getContext('2d'), level(),
      new Set(state.differences.map((d) => d.id)));

    el('nameA').textContent = level().name + ' — ' + level().subtitle;
    el('nameB').textContent = 'the same scene, lying ' + state.differences.length + ' times';
    hideOverlay();
    setStatus('Find ' + state.differences.length + ' differences in “' +
      level().name + '”. Click either picture.');
    refreshChrome();
  }

  /* ---------------- HUD / chrome ---------------- */

  function setStatus(text) { el('statusLine').textContent = text; }

  function toast(text, ms = 1500) {
    const t = el('toast');
    t.textContent = text;
    t.hidden = false;
    state.toastUntil = performance.now() + ms;
  }

  function refreshChrome() {
    el('hudRemaining').textContent = String(remaining());
    el('hudFound').textContent = state.found.size + ' / ' + state.differences.length;
    el('hudTime').textContent = formatTime(state.seconds);
    el('hudScore').textContent = String(state.score);
    el('hudStreak').textContent = '×' + state.streak;
    const maxHearts = DIFFICULTIES[state.difficulty].hearts;
    el('hudMistakes').textContent =
      '♥'.repeat(Math.max(0, state.hearts)) + '♡'.repeat(Math.max(0, maxHearts - state.hearts));
    el('hintCount').textContent = String(state.hints);
    el('hintBtn').disabled = state.hints <= 0 || !state.playing || state.over;
    el('lensBtn').classList.toggle('on', state.lens.on);
    el('pauseBtn').textContent = state.paused ? '▶ Resume' : '⏸ Pause';

    const pips = el('foundPips');
    pips.innerHTML = '';
    state.differences.forEach((d) => {
      const pip = doc.createElement('span');
      pip.className = 'pip' + (state.found.has(d.id) ? ' got' : '');
      pip.textContent = '✓';
      pip.title = state.found.has(d.id) ? d.label : 'Still hiding…';
      pips.appendChild(pip);
    });

    const tabs = el('levelTabs');
    tabs.innerHTML = '';
    LEVELS.forEach((lv, i) => {
      const btn = doc.createElement('button');
      btn.type = 'button';
      const locked = i >= progress.unlocked;
      const stars = progress.stars[lv.id] || 0;
      btn.className = (i === state.levelIndex ? 'active' : '') + (locked ? ' locked' : '');
      btn.textContent = (locked ? '🔒 ' : '') + (i + 1) + '. ' + lv.name +
        (stars ? ' ' + '★'.repeat(stars) : '');
      btn.disabled = locked;
      btn.addEventListener('click', () => { playClick(); startLevel(i); });
      tabs.appendChild(btn);
    });
    doc.querySelectorAll('#difficulty button').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.diff === state.difficulty);
    });
  }

  /* ---------------- marking differences ---------------- */

  function markAt(x, y, side) {
    if (!state.playing || state.paused || state.over) return;
    unlockAudio();
    state.clicks++;
    const hit = hitTest(state.differences, state.found, x, y);
    if (hit) {
      state.found.add(hit.id);
      state.foundAt.set(hit.id, performance.now());
      state.streak++;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      const gained = pointsForFind(state.streak - 1, state.seconds - state.lastFindAt);
      state.lastFindAt = state.seconds;
      state.score += gained;
      if (state.hintId === hit.id) state.hintId = null;
      playFind(state.streak - 1);
      toast('✓ ' + hit.label + '  +' + gained);
      setStatus(remaining() === 0
        ? 'That was the last one!'
        : 'Found it — ' + remaining() + ' still hiding. Streak ×' + state.streak + '.');
      refreshChrome();
      if (remaining() === 0) winLevel();
      return;
    }
    // Clicking an already-ringed difference is not a mistake.
    const already = hitTest(state.differences, new Set(), x, y);
    if (already && state.found.has(already.id)) {
      playAlready();
      setStatus('Already found: ' + already.label.toLowerCase() + '.');
      return;
    }
    state.mistakes++;
    state.streak = 0;
    state.hearts--;
    state.score = Math.max(0, state.score - 40);
    state.wrongMarks.push({ x, y, side, until: performance.now() + 900 });
    const wrap = side === 'B' ? panels[1].wrap : panels[0].wrap;
    wrap.classList.remove('shake');
    void wrap.offsetWidth; // restart the shake animation
    wrap.classList.add('shake');
    playMistake();
    setStatus(state.hearts > 0
      ? 'Not there — the twins agree at that spot. ' + state.hearts + ' hearts left.'
      : 'Out of hearts!');
    refreshChrome();
    if (state.hearts <= 0) loseLevel();
  }

  function useHint() {
    if (!state.playing || state.paused || state.over || state.hints <= 0) return;
    const unfound = state.differences.filter((d) => !state.found.has(d.id));
    if (!unfound.length) return;
    unlockAudio();
    const pick = unfound[Math.floor(Math.random() * unfound.length)];
    state.hints--;
    state.hintsUsed++;
    state.score = Math.max(0, state.score - 30);
    state.hintId = pick.id;
    state.hintUntil = performance.now() + 2600;
    playHint();
    setStatus('Hint: watch the pulsing ring — something there is lying.');
    refreshChrome();
  }

  function winLevel() {
    state.over = true;
    state.playing = false;
    const diff = DIFFICULTIES[state.difficulty];
    const bonus = completionBonus({
      heartsLeft: state.hearts, hintsLeft: state.hints,
      seconds: state.seconds, parSeconds: diff.parSeconds,
    });
    state.score += bonus;
    const stars = starsFor({
      mistakes: state.mistakes, hintsUsed: state.hintsUsed,
      seconds: state.seconds, parSeconds: diff.parSeconds,
    });
    const accuracy = state.clicks
      ? Math.round(100 * state.found.size / state.clicks) : 100;
    progress.stars[level().id] = Math.max(progress.stars[level().id] || 0, stars);
    progress.best[level().id] = Math.max(progress.best[level().id] || 0, state.score);
    progress.unlocked = Math.max(progress.unlocked,
      Math.min(LEVELS.length, state.levelIndex + 2));
    saveProgress();
    playWin();
    refreshChrome();
    const isLast = state.levelIndex >= LEVELS.length - 1;
    showOverlay(
      '<h2>🎉 Picture solved!</h2>' +
      '<div class="stars">' + '★'.repeat(stars) +
        '<span class="dim">' + '★'.repeat(3 - stars) + '</span></div>' +
      '<p>Every lie in “' + level().name + '” found on ' + diff.label + '.</p>' +
      '<div class="statGrid">' +
        '<div><b>' + formatTime(state.seconds) + '</b><span>TIME</span></div>' +
        '<div><b>' + accuracy + '%</b><span>ACCURACY</span></div>' +
        '<div><b>' + state.mistakes + '</b><span>MISTAKES</span></div>' +
        '<div><b>' + state.score + '</b><span>SCORE</span></div>' +
      '</div>' +
      '<p>Completion bonus +' + bonus + ' · best streak ×' + state.bestStreak + '</p>',
      [
        ...(isLast ? [] : [{
          label: 'Next picture ▶', primary: true,
          onClick: () => startLevel(state.levelIndex + 1),
        }]),
        { label: 'Play again', onClick: () => startLevel(state.levelIndex) },
        ...(isLast ? [{
          label: 'Back to Harbour', primary: true, onClick: () => startLevel(0),
        }] : []),
      ]);
  }

  function loseLevel() {
    state.over = true;
    state.playing = false;
    playLose();
    // Reveal the ones that got away, grey-ringed, behind the sheet.
    for (const d of state.differences) {
      if (!state.found.has(d.id)) state.foundAt.set('missed:' + d.id, performance.now());
    }
    refreshChrome();
    showOverlay(
      '<h2>💔 Out of hearts</h2>' +
      '<p>The twins kept ' + remaining() + ' secret' +
        (remaining() === 1 ? '' : 's') + ' in “' + level().name +
        '”. The grey rings show where they were hiding.</p>' +
      '<div class="statGrid">' +
        '<div><b>' + state.found.size + ' / ' + state.differences.length + '</b><span>FOUND</span></div>' +
        '<div><b>' + formatTime(state.seconds) + '</b><span>TIME</span></div>' +
        '<div><b>' + state.score + '</b><span>SCORE</span></div>' +
      '</div>',
      [
        { label: 'Try again', primary: true, onClick: () => startLevel(state.levelIndex) },
        {
          label: 'Easier (5 differences)',
          onClick: () => startLevel(state.levelIndex, 'easy'),
        },
      ]);
  }

  /* ---------------- overlays ---------------- */

  function showOverlay(html, buttons) {
    el('overlayBody').innerHTML = html;
    const row = el('overlayButtons');
    row.innerHTML = '';
    for (const b of buttons) {
      const btn = doc.createElement('button');
      btn.type = 'button';
      btn.textContent = b.label;
      if (b.primary) btn.className = 'primary';
      btn.addEventListener('click', () => { playClick(); b.onClick(); });
      row.appendChild(btn);
    }
    el('overlay').hidden = false;
    const first = row.querySelector('button');
    if (first) first.focus();
  }

  function hideOverlay() { el('overlay').hidden = true; }

  function showHelp() {
    const wasPlaying = state.playing && !state.paused;
    if (wasPlaying) state.paused = true;
    showOverlay(
      '<h2>🏮 How to play</h2>' +
      '<p>Each level shows the same illustrated scene twice. ' +
      'Picture B is lying in a handful of places.</p>' +
      '<ul>' +
      '<li>Click <b>either</b> picture where they disagree — rings mark both.</li>' +
      '<li>The big counter shows how many differences <b>remain</b>.</li>' +
      '<li>Wrong clicks cost a heart and break your streak.</li>' +
      '<li>Hints pulse a ring around one hiding place (−30 pts).</li>' +
      '<li>The lens magnifies fine detail; arrows + Enter play by keyboard.</li>' +
      '<li>Finish fast, clean and hint-free for three stars.</li>' +
      '</ul>',
      [{
        label: 'Back to the hunt', primary: true,
        onClick: () => { hideOverlay(); if (wasPlaying) state.paused = false; refreshChrome(); },
      }]);
  }

  function togglePause() {
    if (!state.playing || state.over) return;
    state.paused = !state.paused;
    if (state.paused) {
      showOverlay('<h2>⏸ Paused</h2><p>The twins are holding still. ' +
        remaining() + ' differences remain in “' + level().name + '”.</p>',
        [
          { label: 'Resume', primary: true, onClick: () => { state.paused = false; hideOverlay(); refreshChrome(); } },
          { label: 'Restart level', onClick: () => startLevel(state.levelIndex) },
        ]);
    } else {
      hideOverlay();
    }
    refreshChrome();
  }

  /* ---------------- rendering ---------------- */

  function drawRing(ctx, d, now, style) {
    const x = d.x * PANEL_W;
    const y = d.y * PANEL_H;
    const baseR = Math.max(26, d.r * PANEL_W * 0.82);
    const born = state.foundAt.get(d.id) || now;
    const age = Math.min(1, (now - born) / 380);
    const pop = 1 + (1 - age) * 0.55 * Math.sin(age * Math.PI);
    const pulse = 1 + Math.sin(now / 320 + d.x * 9) * 0.045;
    const r = baseR * pop * pulse;
    ctx.save();
    if (style === 'hint') {
      ctx.setLineDash([9, 7]);
      ctx.lineDashOffset = -now / 28;
      ctx.strokeStyle = '#2ec4b6';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(x, y, r + 12 + Math.sin(now / 180) * 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Halo, ring, and a check badge so finds read at thumbnail size.
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = style === 'missed' ? 'rgba(200,205,220,0.9)' : 'rgba(255,201,71,0.35)';
    ctx.lineWidth = 11;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = style === 'missed' ? '#c8cddc' : '#ffc947';
    ctx.lineWidth = 4.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    const bx = x + r * 0.72;
    const by = y - r * 0.72;
    ctx.beginPath();
    ctx.arc(bx, by, 11, 0, Math.PI * 2);
    ctx.fillStyle = style === 'missed' ? '#8b93a8'
      : style === 'hint' ? '#178f83' : '#2e9e54';
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.beginPath();
    if (style === 'found') {
      ctx.moveTo(bx - 5, by);
      ctx.lineTo(bx - 1.5, by + 4);
      ctx.lineTo(bx + 5.5, by - 4.5);
    } else if (style === 'missed') {
      ctx.moveTo(bx - 4.5, by - 4.5); ctx.lineTo(bx + 4.5, by + 4.5);
      ctx.moveTo(bx + 4.5, by - 4.5); ctx.lineTo(bx - 4.5, by + 4.5);
    } else {
      ctx.moveTo(bx, by - 5.5); ctx.lineTo(bx, by + 1);
      ctx.moveTo(bx, by + 4.6); ctx.lineTo(bx, by + 5.2);
    }
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();
  }

  function drawPanel(panel, base, now) {
    const { ctx } = panel;
    ctx.clearRect(0, 0, PANEL_W, PANEL_H);
    ctx.drawImage(base, 0, 0);
    if (state.paused && !state.over) {
      ctx.fillStyle = 'rgba(14,18,38,0.55)';
      ctx.fillRect(0, 0, PANEL_W, PANEL_H);
    }
    for (const d of state.differences) {
      if (state.found.has(d.id)) drawRing(ctx, d, now, 'found');
      else if (state.over && state.foundAt.has('missed:' + d.id)) {
        drawRing(ctx, { ...d }, now, 'missed');
      }
    }
    if (state.hintId && now < state.hintUntil) {
      const d = state.differences.find((v) => v.id === state.hintId);
      if (d && !state.found.has(d.id)) drawRing(ctx, d, now, 'hint');
    }
    // Wrong-click crosses fade out on the panel that was clicked.
    state.wrongMarks = state.wrongMarks.filter((m) => m.until > now);
    for (const m of state.wrongMarks) {
      if (m.side !== panel.side) continue;
      const x = m.x * PANEL_W;
      const y = m.y * PANEL_H;
      const fade = Math.min(1, (m.until - now) / 350);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.strokeStyle = '#ff5d73';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
      ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
      ctx.stroke();
      ctx.restore();
    }
    // Keyboard crosshair, mirrored on both pictures.
    if (state.crosshair.visible && state.playing && !state.paused) {
      const x = state.crosshair.x * PANEL_W;
      const y = state.crosshair.y * PANEL_H;
      ctx.save();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#ff5d73';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
      for (const [dx, dy] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) {
        ctx.beginPath();
        ctx.moveTo(x + dx * 21, y + dy * 21);
        ctx.lineTo(x + dx * 30, y + dy * 30);
        ctx.stroke();
      }
      ctx.fillStyle = '#ff5d73';
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // Magnifier lens: a 2x circular crop of this panel's own picture.
    if (state.lens.on && state.lens.side === panel.side && state.playing) {
      const x = state.lens.x * PANEL_W;
      const y = state.lens.y * PANEL_H;
      const r = 82;
      const src = r; // source half-size -> 2x magnification
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(base,
        Math.max(0, Math.min(PANEL_W - src, x - src / 2)),
        Math.max(0, Math.min(PANEL_H - src, y - src / 2)),
        src, src, x - r, y - r, r * 2, r * 2);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.strokeStyle = '#fdf3da';
      ctx.lineWidth = 5;
      ctx.stroke();
      ctx.strokeStyle = '#8a5a2e';
      ctx.lineWidth = 2.4;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + r * 0.68, y + r * 0.68);
      ctx.lineTo(x + r * 1.12, y + r * 1.12);
      ctx.strokeStyle = '#8a5a2e';
      ctx.lineWidth = 13;
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.restore();
    }
  }

  let lastFrame = performance.now();
  let lastHudSecond = -1;
  function frame(now) {
    const dt = Math.min(0.1, (now - lastFrame) / 1000);
    lastFrame = now;
    if (state.playing && !state.paused && !state.over) {
      state.seconds += dt;
      const whole = Math.floor(state.seconds);
      if (whole !== lastHudSecond) {
        lastHudSecond = whole;
        el('hudTime').textContent = formatTime(state.seconds);
      }
    }
    if (state.toastUntil && now > state.toastUntil) {
      el('toast').hidden = true;
      state.toastUntil = 0;
    }
    drawPanel(panels[0], baseA, now);
    drawPanel(panels[1], baseB, now);
    requestAnimationFrame(frame);
  }

  /* ---------------- input ---------------- */

  function panelPoint(event, canvas) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (event.clientY - rect.top) / rect.height)),
    };
  }

  for (const panel of panels) {
    panel.canvas.addEventListener('pointerdown', (event) => {
      const p = panelPoint(event, panel.canvas);
      state.crosshair = { x: p.x, y: p.y, visible: false };
      markAt(p.x, p.y, panel.side);
    });
    panel.canvas.addEventListener('pointermove', (event) => {
      const p = panelPoint(event, panel.canvas);
      state.lens.side = panel.side;
      state.lens.x = p.x;
      state.lens.y = p.y;
    });
    panel.canvas.addEventListener('pointerleave', () => {
      if (state.lens.side === panel.side) state.lens.side = null;
    });
  }

  doc.addEventListener('keydown', (event) => {
    const key = event.key;
    unlockAudio();
    if (key.startsWith('Arrow')) {
      event.preventDefault();
      state.crosshair.visible = true;
      const step = event.shiftKey ? 0.012 : 0.04;
      if (key === 'ArrowLeft') state.crosshair.x -= step;
      if (key === 'ArrowRight') state.crosshair.x += step;
      if (key === 'ArrowUp') state.crosshair.y -= step * (PANEL_W / PANEL_H);
      if (key === 'ArrowDown') state.crosshair.y += step * (PANEL_W / PANEL_H);
      state.crosshair.x = Math.max(0.01, Math.min(0.99, state.crosshair.x));
      state.crosshair.y = Math.max(0.01, Math.min(0.99, state.crosshair.y));
      state.lens.x = state.crosshair.x;
      state.lens.y = state.crosshair.y;
      if (!state.lens.side) state.lens.side = 'A';
    } else if (key === 'Enter' || key === ' ') {
      if (state.crosshair.visible && el('overlay').hidden) {
        event.preventDefault();
        markAt(state.crosshair.x, state.crosshair.y, 'A');
      }
    } else if (key === 'h' || key === 'H') useHint();
    else if (key === 'm' || key === 'M') toggleLens();
    else if (key === 'p' || key === 'P' || key === 'Escape') togglePause();
    else if (key === 'r' || key === 'R') startLevel(state.levelIndex);
    else if (key === '?') showHelp();
    else if (['1', '2', '3'].includes(key)) {
      const i = Number(key) - 1;
      if (i < progress.unlocked) startLevel(i);
    }
  });

  function toggleLens() {
    state.lens.on = !state.lens.on;
    if (state.lens.on && !state.lens.side) state.lens.side = 'A';
    setStatus(state.lens.on
      ? 'Lens on — hover a picture to magnify it. Clicks still mark differences.'
      : 'Lens off.');
    refreshChrome();
  }

  el('hintBtn').addEventListener('click', useHint);
  el('lensBtn').addEventListener('click', () => { playClick(); toggleLens(); });
  el('pauseBtn').addEventListener('click', () => { playClick(); togglePause(); });
  el('restartBtn').addEventListener('click', () => { playClick(); startLevel(state.levelIndex); });
  el('helpBtn').addEventListener('click', () => { playClick(); showHelp(); });
  el('soundBtn').addEventListener('click', (event) => {
    setSoundEnabled(!soundEnabled());
    event.currentTarget.textContent = soundEnabled() ? '🔊' : '🔇';
    if (soundEnabled()) playClick();
  });
  doc.querySelectorAll('#difficulty button').forEach((btn) => {
    btn.addEventListener('click', () => {
      playClick();
      startLevel(state.levelIndex, btn.dataset.diff);
    });
  });

  /* ---------------- staged screenshots ----------------
     ?shot=1..4 poses deterministic mid-game states so the entry's
     screenshots are real renders of this exact code: several rings
     found, several differences still hiding, counters live. */

  function stageShot(n) {
    progress.unlocked = LEVELS.length;
    if (n === 1) {
      startLevel(0, 'normal');
      pose(['moon', 'sail', 'gull'], { seconds: 74, score: 425, streak: 3, hearts: 4, clicks: 4 });
      state.crosshair = { x: 0.66, y: 0.66, visible: true };
      setStatus('Found it — 5 still hiding. Streak ×3.');
      toast('✓ +150', 60000);
    } else if (n === 2) {
      startLevel(1, 'normal');
      pose(['butterfly', 'big-flower', 'watering', 'lantern'],
        { seconds: 118, score: 640, streak: 2, hearts: 5, clicks: 5, hints: 2, hintsUsed: 1 });
      state.hintId = 'fern-sign';
      state.hintUntil = performance.now() + 60000;
      state.lens = { on: true, side: 'B', x: 0.30, y: 0.32 };
      setStatus('Hint: watch the pulsing ring — something there is lying.');
    } else if (n === 3) {
      startLevel(2, 'hard');
      pose(['tower-clock', 'awning', 'banner', 'smoke'],
        { seconds: 96, score: 590, streak: 4, hearts: 3, clicks: 6, hints: 1, hintsUsed: 1 });
      state.crosshair = { x: 0.86, y: 0.70, visible: true };
      setStatus('Found it — 6 still hiding. Streak ×4.');
      toast('✓ +175', 60000);
    } else if (n === 4) {
      startLevel(0, 'normal');
      pose(state.differences.map((d) => d.id),
        { seconds: 132, score: 1180, streak: 8, hearts: 4, clicks: 9, hints: 2, hintsUsed: 1 });
      state.bestStreak = 8;
      state.mistakes = 1;
      winLevel();
    }
    refreshChrome();
  }

  function pose(foundIds, fields) {
    const now = performance.now();
    for (const id of foundIds) {
      state.found.add(id);
      state.foundAt.set(id, now - 4000); // settled rings, no pop mid-shot
    }
    Object.assign(state, fields);
    state.lastFindAt = state.seconds;
  }

  startLevel(0, 'normal');
  requestAnimationFrame(frame);

  return {
    startLevel,
    stageShot,
    markAt,
    useHint,
    snapshot: () => ({
      level: level().id,
      difficulty: state.difficulty,
      found: [...state.found],
      remaining: remaining(),
      score: state.score,
      hearts: state.hearts,
      over: state.over,
    }),
  };
}
