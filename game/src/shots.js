// shots.js — state deterministik untuk screenshot `?shot=cover|title|win|loss&seed=1`.
// Setiap shot membangun state permainan lengkap dari bibit, tanpa memainkan game:
// cover = duel ronde 3 vs Raja Bayang, title = layar judul,
// win = layar menang, loss = layar kalah. Render ASLI dari kode game yang sama.
import { CONFIG, ENEMIES } from './config.js';
import { STARTER_DECK, ENEMY_DECKS } from './cards.js';
import { makeRng, buildDeck, resetUidCounter } from './deck.js';
import { createEnemy, chooseIntent } from './ai.js';
import { finalScore } from './combat.js';

function baseState(seed) {
  resetUidCounter();
  const rng = makeRng(seed);
  return {
    seed, rng,
    round: 1, screen: 'duel', turn: 1,
    player: {
      life: 30, maxLife: CONFIG.playerMaxLife, energy: 3, maxEnergy: 3, shield: 0,
      deck: [], hand: [], discard: [],
    },
    enemy: null,
    resonance: { suit: null, chain: 0, bonus: 0 },
    log: [], cardsPlayed: 0, damageDealt: 0, score: 0,
    selectedUid: null,
  };
}

/** Duel ronde 3: meja penuh — hand 5 kartu, tangan lawan 4 terbuka, intent SERANG 9, resonansi Api x3. */
function coverState(seed) {
  const s = baseState(seed);
  s.round = 3;
  s.turn = 7;
  s.cardsPlayed = 27;
  s.damageDealt = 118;
  s.player.energy = 5;
  s.player.maxEnergy = 5;
  s.player.shield = 4;
  // Hand pemain: 3 Api berurutan (rantai resonansi) + 1 Ombak + 1 Daun.
  s.player.hand = buildDeck(['api-3', 'api-1', 'api-6', 'ombak-2', 'daun-4'], s.rng);
  s.player.deck = buildDeck(STARTER_DECK.slice(0, 14), s.rng);
  s.player.discard = buildDeck(['api-2', 'api-4', 'ombak-1', 'daun-2', 'batu-1', 'batu-3'], s.rng);
  s.resonance = { suit: 'api', chain: 3, bonus: 6 };
  s.score = s.player.life * 100 + (s.round - 1) * 500 + s.cardsPlayed * 10;

  // Lawan: Raja Bayang, life 40, hand 4 terbuka, intent SERANG 9.
  const enemy = createEnemy(2, s.rng);
  enemy.life = 40;
  enemy.maxLife = 40;
  enemy.shield = 2;
  enemy.hand = buildDeck(['batu-5', 'api-6', 'ombak-8', 'daun-7'], s.rng);
  enemy.deck = buildDeck(ENEMY_DECKS.bayang.slice(0, 10), s.rng);
  enemy.intent = { kind: 'attack', value: 9, label: 'SERANG 9', cardUid: enemy.hand[1].uid };
  s.enemy = enemy;
  s.log = [
    'Kamu memainkan Tombak Membara — serang 9!',
    'Resonansi Api ×3 (+6)!',
    'Raja Bayang menyiapkan SERANG 9…',
  ];
  return s;
}

/** Layar menang: Raja Bayang tumbang, skor 4310, bintang 3. */
function winState(seed) {
  const s = baseState(seed);
  s.round = 3;
  s.screen = 'win';
  s.player.life = 24;
  s.player.energy = 5;
  s.player.maxEnergy = 5;
  s.player.deck = buildDeck(STARTER_DECK.slice(0, 20), s.rng);
  s.player.discard = buildDeck(['api-1', 'api-2', 'ombak-1', 'daun-1', 'batu-1', 'api-3', 'ombak-3'], s.rng);
  s.cardsPlayed = 41;
  s.damageDealt = 96;
  const enemy = createEnemy(2, s.rng);
  enemy.life = 0;
  enemy.intent = { kind: 'attack', value: 5, label: 'SERANG 5', cardUid: null };
  s.enemy = enemy;
  s.score = finalScore(s.player.life, 3, s.cardsPlayed);
  s.log = ['Raja Bayang tumbang!', 'Pusaka jatuh ke tanganmu.', 'Kemenangan!'];
  return s;
}

/** Layar kalah: life 0 vs Siluman Kabut 12, ronde 1. */
function lossState(seed) {
  const s = baseState(seed);
  s.round = 1;
  s.screen = 'loss';
  s.player.life = 0;
  s.player.energy = 1;
  s.player.deck = buildDeck(STARTER_DECK.slice(0, 12), s.rng);
  s.player.discard = buildDeck(['api-1', 'api-2', 'ombak-1', 'daun-1', 'batu-1', 'api-3', 'ombak-3', 'daun-2'], s.rng);
  s.cardsPlayed = 9;
  s.damageDealt = 23;
  const enemy = createEnemy(0, s.rng);
  enemy.life = 12;
  enemy.intent = { kind: 'attack', value: 7, label: 'SERANG 7', cardUid: null };
  s.enemy = enemy;
  s.score = finalScore(0, 0, s.cardsPlayed);
  s.log = ['Siluman Kabut menyerang 7!', 'Life-mu habis…', 'Kalah di ronde 1.'];
  return s;
}

/** Bangun state untuk ?shot=. Mengembalikan { state, screen } atau null bila shot tak dikenal. */
export function buildShotState(kind, seed = 1) {
  if (kind === 'cover') return { state: coverState(seed), screen: 'duel' };
  if (kind === 'title') return { state: null, screen: 'title' };
  if (kind === 'win') return { state: winState(seed), screen: 'win' };
  if (kind === 'loss') return { state: lossState(seed), screen: 'loss' };
  return null;
}

/** Daftar shot yang didukung (dipakai shots.json / take-shots.js). */
export const SHOT_KINDS = ['cover', 'title', 'win', 'loss'];
