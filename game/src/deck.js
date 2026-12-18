// deck.js — zona kartu & RNG bibit: deck / hand / discard.
// INVARIAN: setiap kartu selalu berada di tepat satu zona (deck, hand, atau discard).
// Semua fungsi di sini murni (tanpa DOM) supaya bisa diuji bot acak di Node.
import { CONFIG } from './config.js';

/** RNG deterministik mulberry32: bibit sama -> urutan sama. */
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Acak array in-place (Fisher-Yates) dengan RNG yang diberikan. */
export function shuffle(arr, rng) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

let uidCounter = 0;

/** Bangun deck dari daftar id definisi kartu -> instans unik {uid, defId}. */
export function buildDeck(defIds, rng) {
  const deck = defIds.map((defId) => ({ uid: `k${++uidCounter}`, defId }));
  return shuffle(deck, rng);
}

/** Reset penghitung uid (dipakai saat permainan baru supaya deterministik). */
export function resetUidCounter() {
  uidCounter = 0;
}

/**
 * Ambil n kartu dari deck ke hand. Bila deck habis, discard di-shuffle jadi deck baru.
 * Bila hand penuh (CONFIG.maxHand), kartu yang berlebih "terbakar" (masuk discard + log).
 * Mengembalikan { drawn: [instans], burned: n, reshuffled: bool }.
 */
export function drawCards(zones, n, rng, log) {
  let drawn = 0;
  let burned = 0;
  let reshuffled = false;
  for (let i = 0; i < n; i++) {
    if (zones.deck.length === 0) {
      if (zones.discard.length === 0) break;
      zones.deck = shuffle(zones.discard.splice(0), rng);
      reshuffled = true;
      if (log) log.push('🔄 Deck habis — discard di-shuffle jadi deck baru.');
    }
    const card = zones.deck.pop();
    if (zones.hand.length >= CONFIG.maxHand) {
      zones.discard.push(card);
      burned++;
      if (log) log.push('🔥 Hand penuh — kartu terbakar ke discard.');
    } else {
      zones.hand.push(card);
      drawn++;
    }
  }
  return { drawn, burned, reshuffled };
}

/** Buang seluruh hand ke discard (akhir giliran). */
export function discardHand(zones) {
  zones.discard.push(...zones.hand.splice(0));
}

/** Hitung total kartu di semua zona — harus selalu sama dengan ukuran deck awal + draft. */
export function totalCards(zones) {
  return zones.deck.length + zones.hand.length + zones.discard.length;
}

/** Periksa invarian zona: tiap uid muncul tepat sekali di deck/hand/discard. */
export function checkZones(zones) {
  const seen = new Set();
  for (const zone of [zones.deck, zones.hand, zones.discard]) {
    for (const card of zone) {
      if (seen.has(card.uid)) return { ok: false, reason: `kartu ${card.uid} duplikat` };
      seen.add(card.uid);
    }
  }
  return { ok: true, total: seen.size };
}
