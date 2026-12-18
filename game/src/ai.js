// ai.js — tiga lawan + intent terbuka + heuristik yang bisa dibaca.
// Aturan intent: lawan SELALU mengumumkan aksi giliran berikutnya di awal giliran
// pemain, dan giliran lawan memainkan PERSIS kartu yang diumumkan itu (bukan label acak).
// Heuristik: life rendah -> bertahan; pemain tanpa perisai -> serang; sisanya trik/draw.
import { ENEMIES } from './config.js';
import { cardById, ENEMY_DECKS } from './cards.js';
import { buildDeck, drawCards } from './deck.js';
import { dealDamage } from './combat.js';

/** Buat state lawan untuk ronde ke-`roundIndex` (0-based) dengan RNG bibit. */
export function createEnemy(roundIndex, rng) {
  const def = ENEMIES[roundIndex];
  const deck = buildDeck(ENEMY_DECKS[def.id], rng);
  const enemy = {
    def, name: def.name, title: def.title, color: def.color,
    life: def.life, maxLife: def.life, shield: 0,
    energy: 3 + roundIndex, maxEnergy: 3 + roundIndex,
    deck, hand: [], discard: [],
    intent: null,
  };
  drawCards(enemy, def.handSize, rng, null);
  return enemy;
}

/**
 * Pilih intent giliran berikutnya dari hand lawan (kartu nyata, bukan label acak).
 * Mengembalikan { kind: 'attack'|'shield'|'trick', value, label, cardUid }.
 */
export function chooseIntent(enemy, player, rng) {
  const hand = enemy.hand.map((inst) => ({ inst, def: cardById(inst.defId) })).filter((x) => x.def);
  if (hand.length === 0) return { kind: 'attack', value: 2, label: 'SERANG 2', cardUid: null };
  const attacks = hand.filter((x) => x.def.atk > 0);
  const shields = hand.filter((x) => x.def.shield > 0 && x.def.atk === 0);
  const tricks = hand.filter((x) => x.def.draw > 0);
  const lowLife = enemy.life <= enemy.maxLife * 0.35;
  const roll = rng();

  if (lowLife && shields.length > 0) {
    const pick = shields.sort((a, b) => b.def.shield - a.def.shield)[0];
    return { kind: 'shield', value: pick.def.shield, label: `PERISAI ${pick.def.shield}`, cardUid: pick.inst.uid };
  }
  if (player.shield === 0 && attacks.length > 0 && roll < 0.65) {
    const pick = attacks.sort((a, b) => b.def.atk - a.def.atk)[0];
    return { kind: 'attack', value: pick.def.atk, label: `SERANG ${pick.def.atk}`, cardUid: pick.inst.uid };
  }
  if (tricks.length > 0 && roll < 0.4) {
    const pick = tricks[0];
    const v = pick.def.atk > 0 ? pick.def.atk : pick.def.draw;
    return { kind: 'trick', value: v, label: pick.def.atk > 0 ? `TRIK ${pick.def.atk}` : `TRIK +${pick.def.draw}`, cardUid: pick.inst.uid };
  }
  if (attacks.length > 0) {
    const pick = attacks.sort((a, b) => b.def.atk - a.def.atk)[0];
    return { kind: 'attack', value: pick.def.atk, label: `SERANG ${pick.def.atk}`, cardUid: pick.inst.uid };
  }
  if (shields.length > 0) {
    const pick = shields[0];
    return { kind: 'shield', value: pick.def.shield, label: `PERISAI ${pick.def.shield}`, cardUid: pick.inst.uid };
  }
  const pick = hand[0];
  return { kind: 'attack', value: pick.def.atk, label: `SERANG ${pick.def.atk}`, cardUid: pick.inst.uid };
}

/**
 * Jalankan giliran lawan: mainkan kartu yang diumumkan intent, lalu (bila energi
 * cukup) satu kartu tambahan termurah. Terapkan efeknya ke pemain.
 * Mengembalikan events[] untuk log. Setelah itu intent baru dipilih untuk giliran berikut.
 */
export function enemyTakeTurn(state, rng) {
  const enemy = state.enemy;
  const player = state.player;
  const events = [];
  enemy.energy = enemy.maxEnergy;
  enemy.shield = 0; // perisai lawan hanya bertahan satu putaran, seperti perisai pemain

  const playOne = (inst) => {
    const def = cardById(inst.defId);
    if (!def || enemy.energy < def.cost) return false;
    enemy.energy -= def.cost;
    enemy.hand.splice(enemy.hand.findIndex((c) => c.uid === inst.uid), 1);
    enemy.discard.push(inst);
    if (def.atk > 0) {
      const hit = dealDamage(player, def.atk);
      events.push({ kind: 'damage', amount: def.atk, text: `${enemy.name} memainkan ${def.name} — serang ${def.atk}!` });
      void hit;
    }
    if (def.shield > 0) {
      enemy.shield += def.shield;
      events.push({ kind: 'shield', amount: def.shield, text: `${enemy.name}: perisai +${def.shield} (${def.name}).` });
    }
    if (def.draw > 0) {
      drawCards(enemy, def.draw, rng, null);
      events.push({ kind: 'draw', amount: def.draw, text: `${enemy.name} mengambil ${def.draw} kartu (${def.name}).` });
    }
    if (def.heal > 0) {
      const healed = Math.min(def.heal, enemy.maxLife - enemy.life);
      enemy.life += healed;
      events.push({ kind: 'heal', amount: healed, text: `${enemy.name} pulih ${healed} life.` });
    }
    return true;
  };

  // 1) Kartu yang diumumkan di intent — wajib dimainkan bila masih di hand.
  const intent = enemy.intent;
  let played = false;
  if (intent && intent.cardUid) {
    const inst = enemy.hand.find((c) => c.uid === intent.cardUid);
    if (inst) played = playOne(inst);
  }
  if (!played) {
    // Kartu intent hilang (tidak mungkin dalam alur normal) — mainkan kartu serang terbaik.
    const best = enemy.hand
      .map((inst) => ({ inst, def: cardById(inst.defId) }))
      .filter((x) => x.def && x.def.atk > 0 && x.def.cost <= enemy.energy)
      .sort((a, b) => b.def.atk - a.def.atk)[0];
    if (best) playOne(best.inst);
    else events.push({ kind: 'idle', text: `${enemy.name} menahan napas — tidak ada kartu yang bisa dimainkan.` });
  }
  // 2) Satu kartu tambahan termurah bila energi sisa cukup.
  const extra = enemy.hand
    .map((inst) => ({ inst, def: cardById(inst.defId) }))
    .filter((x) => x.def && x.def.cost <= enemy.energy)
    .sort((a, b) => a.def.cost - b.def.cost)[0];
  if (extra) playOne(extra.inst);

  // Buang sisa hand lawan, ambil kartu baru, umumkan intent berikutnya.
  enemy.discard.push(...enemy.hand.splice(0));
  drawCards(enemy, enemy.def.handSize, rng, null);
  enemy.intent = chooseIntent(enemy, player, rng);
  return events;
}
