// draft.js — hadiah antar ronde: pilih 1 dari 3 kartu, pulih 6 life.
// Kartu draft masuk ke deck pemain (bukan hand), terlihat di log + counter deck.
import { CARDS } from './cards.js';
import { CONFIG } from './config.js';

/** Tawarkan 3 kartu acak dari seluruh 36 kartu (boleh duplikat definisi yang sudah dimiliki). */
export function draftChoices(rng, n = 3) {
  const pool = [...CARDS];
  const picks = [];
  for (let i = 0; i < n; i++) {
    picks.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  }
  return picks;
}

let draftUidCounter = 0;

/**
 * Terapkan pilihan draft: kartu baru masuk deck (di-shuffle ke deck), pulih life.
 * Mengembalikan ringkasan untuk log.
 */
export function applyDraft(state, zones, defId) {
  const uid = `d${++draftUidCounter}`;
  zones.deck.push({ uid, defId });
  const before = state.player.life;
  state.player.life = Math.min(state.player.maxLife, state.player.life + CONFIG.healBetweenRounds);
  return {
    defId,
    healed: state.player.life - before,
    deckSize: zones.deck.length + zones.hand.length + zones.discard.length,
  };
}
