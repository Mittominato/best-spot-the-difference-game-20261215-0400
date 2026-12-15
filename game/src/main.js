// Lantern Twins — boot.
//
// Creates the game, then honours ?shot=1..4 (staged screenshot poses)
// and ?level=1..3 / ?difficulty=easy|normal|hard deep links. With no
// parameters it simply opens on the harbour, ready to play offline.

import { createGame } from './game.js';

const game = createGame(document);
window.lanternTwins = game;

const params = new URLSearchParams(location.search);
const shot = Number(params.get('shot'));
if (shot >= 1 && shot <= 4) {
  game.stageShot(shot);
} else {
  const level = Number(params.get('level'));
  const difficulty = params.get('difficulty');
  if (level >= 1 && level <= 3) {
    game.startLevel(level - 1,
      ['easy', 'normal', 'hard'].includes(difficulty) ? difficulty : 'normal');
  }
}

// A tiny console greeting for curious players poking at the source.
console.log('%c🏮 Lantern Twins%c — two pictures, a handful of lies. ' +
  'Try ?level=2 or press ? in game for help.',
  'font-weight:bold;color:#ffc857', 'color:inherit');
