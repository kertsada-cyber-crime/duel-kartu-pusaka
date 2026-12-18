// combat.js — damage, perisai, dan RESONANSI.
// Resonansi: kartu kedua dan seterusnya dengan suit yang sama berturut-turut dalam
// satu giliran mendapat +2 kekuatan per tingkat rantai (kartu ke-2 +2, ke-3 +4, ...).
// Ganti suit = rantai putus. Bonus hanya berlaku untuk kartu serang (atk > 0).
import { CONFIG } from './config.js';
import { cardById } from './cards.js';
import { drawCards } from './deck.js';

/** Bonus resonansi untuk kartu ke-`chain` dalam rantai (chain 1 = kartu pertama, bonus 0). */
export function resonanceBonus(chain) {
  return chain <= 1 ? 0 : CONFIG.resonanceBonusPerChain * (chain - 1);
}

/**
 * Terapkan damage ke target yang punya {life, shield}: perisai menyerap dulu,
 * sisanya mengurangi life. Mengembalikan damage yang tembus ke life.
 */
export function dealDamage(target, amount) {
  const absorbed = Math.min(target.shield, amount);
  target.shield -= absorbed;
  const through = amount - absorbed;
  target.life = Math.max(0, target.life - through);
  return { absorbed, through };
}

/**
 * Mainkan satu kartu pemain dari hand.
 * state: { player, enemy, resonance:{suit,chain,bonus}, log, cardsPlayed, damageDealt }
 * zones: { deck, hand, discard } milik pemain.
 * Mengembalikan { ok, reason?, events: [...] } — kartu pindah hand -> discard.
 */
export function playPlayerCard(state, zones, uid, rng) {
  const idx = zones.hand.findIndex((c) => c.uid === uid);
  if (idx === -1) return { ok: false, reason: 'Kartu tidak ada di hand.', events: [] };
  const inst = zones.hand[idx];
  const def = cardById(inst.defId);
  if (!def) return { ok: false, reason: 'Kartu tidak dikenal.', events: [] };
  if (state.player.energy < def.cost) {
    return { ok: false, reason: `Energi kurang — ${def.name} butuh ${def.cost} energi.`, events: [] };
  }

  // Resonansi: suit sama dengan kartu sebelumnya dalam giliran ini -> rantai naik.
  let chain = 1;
  if (state.resonance.suit === def.suit && state.resonance.chain > 0) chain = state.resonance.chain + 1;
  state.resonance.suit = def.suit;
  state.resonance.chain = chain;
  const bonus = resonanceBonus(chain);
  state.resonance.bonus += bonus;

  state.player.energy -= def.cost;
  zones.hand.splice(idx, 1);
  zones.discard.push(inst);
  state.cardsPlayed++;
  const events = [];

  // Pusaka Leluhur: atk 10 bila rantai resonansi sudah >= 2.
  let atk = def.atk;
  if (def.id === 'api-7' && chain >= 2) atk = 10;
  const totalAtk = atk + (atk > 0 ? bonus : 0);
  if (totalAtk > 0) {
    const hit = dealDamage(state.enemy, totalAtk);
    state.damageDealt += hit.through + hit.absorbed;
    events.push({
      kind: 'damage', amount: totalAtk, absorbed: hit.absorbed, through: hit.through,
      text: `${def.name} menyerang ${totalAtk}${bonus > 0 ? ` (resonansi +${bonus})` : ''}!`,
    });
  }
  if (def.shield > 0) {
    state.player.shield += def.shield;
    events.push({ kind: 'shield', amount: def.shield, text: `${def.name}: perisai +${def.shield}.` });
  }
  if (def.draw > 0) {
    events.push({ kind: 'draw', amount: def.draw, text: `${def.name}: ambil ${def.draw} kartu.` });
    drawCards(zones, def.draw, rng, state.log);
  }
  if (def.heal > 0) {
    const healed = Math.min(def.heal, state.player.maxLife - state.player.life);
    state.player.life += healed;
    events.push({ kind: 'heal', amount: healed, text: `${def.name}: pulih ${healed} life.` });
  }
  if (chain >= 2 && atk > 0) {
    events.push({ kind: 'resonance', amount: bonus, text: `Resonansi ${def.suit} ×${chain} (+${bonus})!` });
  }
  return { ok: true, events, def, chain, bonus, totalAtk };
}

/** Skor akhir: life sisa x100 + ronde x500 + kartu dimainkan x10. */
export function finalScore(life, roundsCleared, cardsPlayed) {
  return life * CONFIG.scorePerLife + roundsCleared * CONFIG.scorePerRound + cardsPlayed * CONFIG.scorePerCardPlayed;
}
