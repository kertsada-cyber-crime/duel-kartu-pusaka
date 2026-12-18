// test.mjs — uji logika DUEL PUSAKA murni (tanpa DOM, tanpa browser).
// Jalankan: node test.mjs  (keluar 0 bila semua cek lolos)
// Bot main acak 1000 giliran + uji satuan resonansi / energi / reshuffle / draft / intent.
import { CONFIG, ENEMIES } from './game/src/config.js';
import { CARDS, STARTER_DECK, cardById } from './game/src/cards.js';
import { makeRng, buildDeck, drawCards, discardHand, checkZones, totalCards, resetUidCounter } from './game/src/deck.js';
import { resonanceBonus, playPlayerCard, dealDamage, finalScore } from './game/src/combat.js';
import { createEnemy, chooseIntent, enemyTakeTurn } from './game/src/ai.js';
import { draftChoices, applyDraft } from './game/src/draft.js';

let passed = 0;
let failed = 0;
function check(name, cond, extra = '') {
  if (cond) { passed++; }
  else { failed++; console.log(`FAIL: ${name} ${extra}`); }
}

// ---------- uji satuan ----------
check('36 kartu', CARDS.length === 36);
check('4 suit x 9', ['api', 'ombak', 'daun', 'batu'].every((s) => CARDS.filter((c) => c.suit === s).length === 9));
check('starter deck 24 kartu', STARTER_DECK.length === 24);
check('semua id kartu starter dikenal', STARTER_DECK.every((id) => cardById(id)));
check('resonansi: rantai 1 -> +0', resonanceBonus(1) === 0);
check('resonansi: rantai 2 -> +2', resonanceBonus(2) === 2);
check('resonansi: rantai 3 -> +4', resonanceBonus(3) === 4);
check('resonansi: rantai 5 -> +8', resonanceBonus(5) === 8);
check('skor akhir: 24 life, 3 ronde, 41 kartu = 4310', finalScore(24, 3, 41) === 4310);

// perisai menyerap dulu, sisanya ke life
{
  const t = { life: 20, shield: 5 };
  const hit = dealDamage(t, 8);
  check('perisai serap 5, tembus 3', hit.absorbed === 5 && hit.through === 3 && t.life === 17 && t.shield === 0);
  const t2 = { life: 3, shield: 10 };
  dealDamage(t2, 4);
  check('life tidak minus', t2.life === 3 && t2.shield === 6);
}

// energi: kartu mahal ditolak, energi tidak berubah
{
  resetUidCounter();
  const rng = makeRng(7);
  const state = {
    player: { life: 30, maxLife: 30, energy: 1, maxEnergy: 3, shield: 0, deck: [], hand: [], discard: [] },
    enemy: { life: 20, maxLife: 20, shield: 0 },
    resonance: { suit: null, chain: 0, bonus: 0 },
    log: [], cardsPlayed: 0, damageDealt: 0,
  };
  state.player.hand = buildDeck(['api-9'], rng); // cost 4
  const res = playPlayerCard(state, state.player, state.player.hand[0].uid, rng);
  check('kartu cost > energi ditolak', res.ok === false && state.player.energy === 1);
  check('kartu ditolak tetap di hand', state.player.hand.length === 1);
}

// resonansi berantai suit sama, putus saat ganti suit
{
  resetUidCounter();
  const rng = makeRng(11);
  const state = {
    player: { life: 30, maxLife: 30, energy: 9, maxEnergy: 9, shield: 0, deck: [], hand: [], discard: [] },
    enemy: { life: 99, maxLife: 99, shield: 0 },
    resonance: { suit: null, chain: 0, bonus: 0 },
    log: [], cardsPlayed: 0, damageDealt: 0,
  };
  state.player.hand = buildDeck(['api-1', 'api-2', 'ombak-1', 'api-3'], rng);
  const play = (defId) => {
    const inst = state.player.hand.find((c) => c.defId === defId);
    return playPlayerCard(state, state.player, inst.uid, rng);
  };
  const r1 = play('api-1'); // atk 4 + 0
  check('rantai 1: bonus 0, damage 4', r1.bonus === 0 && r1.totalAtk === 4);
  const r2 = play('api-2'); // atk 3 + 2 = 5
  check('rantai 2: bonus +2, damage 5', r2.bonus === 2 && r2.totalAtk === 5);
  const r3 = play('ombak-1'); // ganti suit -> rantai putus, atk 2 + 0
  check('ganti suit: rantai putus, bonus 0', r3.bonus === 0 && r3.totalAtk === 2 && state.resonance.chain === 1);
  check('bonus kumulatif resonansi = 2', state.resonance.bonus === 2);
}

// deck habis -> discard di-shuffle jadi deck baru
{
  resetUidCounter();
  const rng = makeRng(3);
  const zones = { deck: buildDeck(['api-1'], rng), hand: [], discard: buildDeck(['api-2', 'api-3', 'daun-1'], rng) };
  const res = drawCards(zones, 2, rng, []);
  check('reshuffle saat deck habis', res.reshuffled === true && res.drawn === 2);
  check('total kartu tetap setelah reshuffle', totalCards(zones) === 4);
}

// draft: tepat +1 kartu, pulih tidak lewat maks
{
  resetUidCounter();
  const rng = makeRng(5);
  const state = { player: { life: 28, maxLife: 30 } };
  const zones = { deck: buildDeck(['api-1'], rng), hand: [], discard: [] };
  const before = totalCards(zones);
  const picks = draftChoices(rng, 3);
  check('draft menawarkan 3 kartu berbeda', picks.length === 3 && new Set(picks.map((p) => p.id)).size === 3);
  const res = applyDraft(state, zones, picks[0].id);
  check('draft menambah tepat 1 kartu', totalCards(zones) === before + 1);
  check('pulih 6 tapi tidak lewat maks (28 -> 30)', state.player.life === 30 && res.healed === 2);
}

// intent lawan selalu menunjuk kartu yang ada di hand-nya
{
  const rng = makeRng(9);
  for (let i = 0; i < 200; i++) {
    const enemy = createEnemy(i % 3, rng);
    const intent = chooseIntent(enemy, { shield: 0 }, rng);
    const inHand = intent.cardUid === null || enemy.hand.some((c) => c.uid === intent.cardUid);
    if (!inHand) { check(`intent ronde ${i} menunjuk kartu di hand`, false, intent.label); break; }
    if (i === 199) check('intent 200x selalu menunjuk kartu di hand', true);
  }
}

// ---------- bot acak: 1000 giliran, invarian zona ----------
{
  let turns = 0;
  let games = 0;
  let wins = 0;
  let losses = 0;
  let zoneFails = 0;
  let energyFails = 0;
  const rng = makeRng(20261218);
  while (turns < 1000 && games < 300) {
    games++;
    resetUidCounter();
    const grng = makeRng(1000 + games);
    const state = {
      round: 1, turn: 1,
      player: { life: 30, maxLife: 30, energy: 3, maxEnergy: 3, shield: 0, deck: [], hand: [], discard: [] },
      enemy: null,
      resonance: { suit: null, chain: 0, bonus: 0 },
      log: [], cardsPlayed: 0, damageDealt: 0,
    };
    state.player.deck = buildDeck(STARTER_DECK, grng);
    let expectedTotal = 24;
    let over = false;
    for (let round = 0; round < 3 && !over; round++) {
      state.round = round + 1;
      state.player.maxEnergy = CONFIG.energyByRound[round];
      state.enemy = createEnemy(round, grng);
      state.enemy.intent = chooseIntent(state.enemy, state.player, grng);
      drawCards(state.player, CONFIG.handSize, grng, state.log);
      let guard = 0;
      while (state.enemy.life > 0 && state.player.life > 0 && guard++ < 200) {
        turns++;
        // giliran pemain: mainkan kartu acak yang mampu dibayar
        state.player.energy = state.player.maxEnergy;
        state.player.shield = 0;
        state.resonance = { suit: null, chain: 0, bonus: 0 };
        let acted = true;
        while (acted) {
          const affordable = state.player.hand.filter((inst) => cardById(inst.defId).cost <= state.player.energy);
          if (affordable.length === 0 || grng() < 0.25) break;
          const pick = affordable[Math.floor(grng() * affordable.length)];
          const before = state.player.energy;
          const res = playPlayerCard(state, state.player, pick.uid, grng);
          if (!res.ok) { acted = false; break; }
          if (state.player.energy < 0 || state.player.energy >= before) energyFails++;
          const z = checkZones(state.player);
          if (!z.ok || totalCards(state.player) !== expectedTotal) zoneFails++;
        }
        if (state.enemy.life <= 0) break;
        // akhiri giliran: buang hand, lawan bergerak, ambil 5
        discardHand(state.player);
        enemyTakeTurn(state, grng);
        if (state.player.life <= 0) break;
        drawCards(state.player, CONFIG.handSize, grng, state.log);
        const z2 = checkZones(state.player);
        if (!z2.ok || totalCards(state.player) !== expectedTotal) zoneFails++;
        if (turns >= 1000) break;
      }
      if (state.enemy.life <= 0 && round < 2) {
        // draft antar ronde
        const picks = draftChoices(grng, 3);
        applyDraft(state, state.player, picks[0].id);
        expectedTotal += 1;
        state.player.life = Math.min(state.player.maxLife, state.player.life + CONFIG.healBetweenRounds);
      }
      if (turns >= 1000) break;
    }
    if (state.enemy && state.enemy.life <= 0 && state.round === 3) wins++;
    else if (state.player.life <= 0) losses++;
    if (turns >= 1000) break;
  }
  check(`bot 1000 giliran selesai (game: ${games}, menang: ${wins}, kalah: ${losses})`, turns >= 1000);
  check('invarian zona: 0 pelanggaran', zoneFails === 0, `pelanggaran=${zoneFails}`);
  check('energi tidak pernah minus / tidak berkurang saat main', energyFails === 0, `pelanggaran=${energyFails}`);
}

console.log(`\nHASIL: ${passed} lolos, ${failed} gagal`);
process.exit(failed === 0 ? 0 : 1);
