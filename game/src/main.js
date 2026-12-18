// main.js — mesin state DUEL PUSAKA: title / duel / draft / win / loss / pause.
// Input mouse DAN keyboard. Mode screenshot: ?shot=cover|title|win|loss&seed=1
// membangun state deterministik lalu menandai window.__shotReady = true.
import { CONFIG, ENEMIES } from './config.js';
import { STARTER_DECK } from './cards.js';
import { makeRng, buildDeck, drawCards, discardHand, resetUidCounter } from './deck.js';
import { playPlayerCard, finalScore } from './combat.js';
import { createEnemy, chooseIntent, enemyTakeTurn } from './ai.js';
import { draftChoices, applyDraft } from './draft.js';
import { renderTable, showFloater, showToast } from './render.js';
import { showTitle, showWin, showLoss, showDraft, showPause, hideOverlay } from './screens.js';
import { buildShotState } from './shots.js';
import * as sound from './sound.js';

const game = {
  state: null,
  muted: false,
  paused: false,
  shotMode: false,
  draftOptions: [],
};

/** State segar untuk permainan baru. */
export function createGame(seed) {
  resetUidCounter();
  const rng = makeRng(seed);
  return {
    seed, rng,
    round: 1, screen: 'title', turn: 1,
    player: {
      life: CONFIG.playerStartLife, maxLife: CONFIG.playerMaxLife,
      energy: CONFIG.energyByRound[0], maxEnergy: CONFIG.energyByRound[0], shield: 0,
      deck: [], hand: [], discard: [],
    },
    enemy: null,
    resonance: { suit: null, chain: 0, bonus: 0 },
    log: [], cardsPlayed: 0, damageDealt: 0, score: 0,
    selectedUid: null,
  };
}

/** Skor berjalan: life x100 + ronde selesai x500 + kartu dimainkan x10. */
function refreshScore() {
  const s = game.state;
  if (!s) return;
  s.score = s.player.life * CONFIG.scorePerLife
    + (s.round - 1) * CONFIG.scorePerRound
    + s.cardsPlayed * CONFIG.scorePerCardPlayed;
}

function addLog(text) {
  game.state.log.push(text);
  if (game.state.log.length > 30) game.state.log.splice(0, game.state.log.length - 30);
}

function rerender() {
  refreshScore();
  renderTable(game, ui);
}

/** Mulai duel dari awal (ronde 1). */
function startDuel() {
  game.state = createGame((Math.random() * 0xffffffff) >>> 0);
  game.state.screen = 'duel';
  game.paused = false;
  hideOverlay();
  setupRound(0);
  addLog('Duel dimulai! Kalahkan Siluman Kabut.');
  rerender();
}

/** Siapkan ronde ke-`roundIndex` (0-based): lawan baru, deck pemain tetap, draw 5. */
function setupRound(roundIndex) {
  const s = game.state;
  s.round = roundIndex + 1;
  s.player.maxEnergy = CONFIG.energyByRound[roundIndex];
  s.player.energy = s.player.maxEnergy;
  s.player.shield = 0;
  s.resonance = { suit: null, chain: 0, bonus: 0 };
  s.selectedUid = null;
  if (roundIndex === 0) {
    s.player.deck = buildDeck(STARTER_DECK, s.rng);
    s.player.hand = [];
    s.player.discard = [];
  }
  s.enemy = createEnemy(roundIndex, s.rng);
  s.enemy.intent = chooseIntent(s.enemy, s.player, s.rng);
  addLog(`${ENEMIES[roundIndex].intro}`);
  drawCards(s.player, CONFIG.handSize, s.rng, s.log);
}

/** Awal giliran pemain: energi penuh, perisai lama hilang, ambil 5 kartu. */
function beginPlayerTurn() {
  const s = game.state;
  s.turn++;
  s.player.energy = s.player.maxEnergy;
  s.player.shield = 0;
  s.resonance = { suit: null, chain: 0, bonus: 0 };
  s.selectedUid = null;
  drawCards(s.player, CONFIG.handSize, s.rng, s.log);
  addLog(`— Giliran ${s.turn} (Ronde ${s.round}) —`);
}

/** Akhiri giliran pemain: buang hand, lawan bergerak, lalu giliran baru. */
function endPlayerTurn() {
  const s = game.state;
  if (!s || s.screen !== 'duel' || game.paused) return;
  discardHand(s.player);
  addLog('Kamu mengakhiri giliran.');
  sound.playClick();
  const events = enemyTakeTurn(s, s.rng);
  for (const ev of events) {
    addLog(ev.text);
    if (ev.kind === 'damage') { showFloater(`-${ev.amount}`, 'dmg'); sound.playHit(); }
    if (ev.kind === 'shield') sound.playShield();
  }
  if (s.player.life <= 0) {
    s.screen = 'loss';
    s.score = finalScore(0, s.round - 1, s.cardsPlayed);
    sound.playLose();
    rerender();
    showLoss(game, ui);
    return;
  }
  beginPlayerTurn();
  rerender();
}

/** Mainkan kartu yang sedang dipilih (klik kedua / Enter). */
function playSelectedCard() {
  const s = game.state;
  if (!s || s.screen !== 'duel' || game.paused || !s.selectedUid) return;
  const res = playPlayerCard(s, s.player, s.selectedUid, s.rng);
  if (!res.ok) {
    showToast(res.reason);
    sound.playClick();
    return;
  }
  s.selectedUid = null;
  for (const ev of res.events) {
    addLog(ev.text);
    if (ev.kind === 'damage') { showFloater(`-${ev.amount}`, 'dmg'); sound.playHit(); }
    if (ev.kind === 'shield') sound.playShield();
    if (ev.kind === 'resonance') { showFloater('RESONANSI!', 'reso'); sound.playCard(); }
  }
  sound.playCard();
  if (s.enemy.life <= 0) {
    onEnemyDefeated();
    return;
  }
  rerender();
}

/** Lawan tumbang: draft (ronde 1–2) atau menang (ronde 3). */
function onEnemyDefeated() {
  const s = game.state;
  addLog(`${s.enemy.name} tumbang!`);
  if (s.round >= 3) {
    s.screen = 'win';
    s.score = finalScore(s.player.life, 3, s.cardsPlayed);
    sound.playWin();
    rerender();
    showWin(game, ui);
    return;
  }
  s.screen = 'draft';
  game.draftOptions = draftChoices(s.rng, 3);
  sound.playWin();
  rerender();
  showDraft(game, game.draftOptions, ui);
}

/** Pilih kartu draft, pulih, lanjut ronde berikut. */
function onDraftPick(defId) {
  const s = game.state;
  const res = applyDraft(s, s.player, defId);
  const def = game.draftOptions.find((d) => d.id === defId);
  addLog(`Draft: ${def ? def.name : defId} masuk deck (${res.deckSize} kartu). Pulih +${res.healed} life.`);
  hideOverlay();
  setupRound(s.round); // s.round masih ronde lama -> setupRound(round) = ronde berikut
  s.screen = 'duel';
  rerender();
}

// ---- antarmuka yang dipakai render.js / screens.js ----
const ui = {
  onCardClick(uid) {
    const s = game.state;
    if (!s || s.screen !== 'duel' || game.paused) return;
    if (s.selectedUid === uid) { playSelectedCard(); return; }
    s.selectedUid = uid;
    sound.playFlip();
    rerender();
  },
  onEndTurn() { endPlayerTurn(); },
  onToggleMute() {
    game.muted = !game.muted;
    sound.setMuted(game.muted);
    rerender();
  },
  onStart() { sound.playClick(); startDuel(); },
  onRestart() { sound.playClick(); startDuel(); },
  onDraftPick(defId) { sound.playCard(); onDraftPick(defId); },
  onResume() {
    game.paused = false;
    hideOverlay();
    sound.playClick();
  },
};

// ---- keyboard: 1–5 pilih kartu, Enter mainkan, Spasi akhiri giliran, Esc jeda ----
document.addEventListener('keydown', (e) => {
  const s = game.state;
  if (!s) return;
  if (e.key === 'Escape') {
    if (s.screen === 'duel') {
      game.paused = !game.paused;
      if (game.paused) showPause(ui);
      else hideOverlay();
    }
    return;
  }
  if (game.paused || s.screen !== 'duel') {
    if (e.key === 'Enter' && (s.screen === 'title' || s.screen === 'win' || s.screen === 'loss')) startDuel();
    return;
  }
  if (e.key >= '1' && e.key <= '5') {
    const idx = Number(e.key) - 1;
    const inst = s.player.hand[idx];
    if (inst) ui.onCardClick(inst.uid);
  } else if (e.key === 'Enter') {
    playSelectedCard();
  } else if (e.key === ' ') {
    e.preventDefault();
    endPlayerTurn();
  }
});

// Klik di luar kartu membatalkan pilihan.
document.getElementById('game').addEventListener('click', () => {
  if (game.state && game.state.selectedUid) {
    game.state.selectedUid = null;
    rerender();
  }
});

// ---- boot: mode screenshot atau permainan biasa ----
function boot() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const seed = Number(params.get('seed') || '1') || 1;
  if (shot) {
    game.shotMode = true;
    const built = buildShotState(shot, seed);
    if (built) {
      if (built.state) {
        game.state = built.state;
        game.state.screen = built.screen;
        // Skor berjalan hanya dihitung ulang saat duel; layar menang/kalah
        // membawa skor finalnya sendiri dari shots.js.
        if (built.screen === 'duel') refreshScore();
        renderTable(game, ui);
      } else {
        game.state = createGame(seed);
        game.state.screen = 'title';
      }
      if (built.screen === 'title') showTitle(ui);
      else if (built.screen === 'win') showWin(game, ui);
      else if (built.screen === 'loss') showLoss(game, ui);
      window.__shotReady = true;
      return;
    }
  }
  game.state = createGame((Math.random() * 0xffffffff) >>> 0);
  game.state.screen = 'title';
  showTitle(ui);
}

boot();
