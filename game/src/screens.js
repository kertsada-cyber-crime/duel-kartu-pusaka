// screens.js — layar title / menang / kalah / draft / jeda.
// Setiap layar adalah overlay di atas meja; tombolnya memanggil kembali ke main.js.
import { SUITS, CONFIG } from './config.js';
import { cardById } from './cards.js';
import { cardNode } from './render.js';
import { starsForLife } from './config.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}

function clearOverlay() {
  const o = document.getElementById('overlay');
  if (o) o.innerHTML = '';
  return document.getElementById('overlay');
}

function bigButton(label, onClick) {
  const b = el('button', 'big-btn', label);
  b.addEventListener('click', onClick);
  return b;
}

/** TITLE: judul besar, 4 suit, tombol mulai, kipas kartu contoh. */
export function showTitle(ui) {
  const o = clearOverlay();
  if (!o) return;
  const panel = el('div', 'screen-panel title-panel');
  panel.append(el('div', 'title-kicker', '✦ KARTU WARISAN NUSANTARA ✦'));
  panel.append(el('h1', 'game-title', 'DUEL PUSAKA'));
  panel.append(el('div', 'game-subtitle', 'Duel kartu empat unsur di pendopo tua — Api, Ombak, Daun, Batu.'));
  const suits = el('div', 'suit-row');
  for (const suit of Object.values(SUITS)) {
    const chip = el('div', 'suit-chip');
    chip.style.setProperty('--suit', suit.color);
    chip.append(el('span', 'suit-chip-icon', suit.icon));
    chip.append(el('span', 'suit-chip-name', suit.name));
    suits.append(chip);
  }
  panel.append(suits);
  panel.append(el('div', 'title-facts', '3 RONDE  •  36 KARTU  •  RESONANSI  •  LAWAN DENGAN NIAT TERBUKA'));
  panel.append(bigButton('⚔️  MULAI DUEL', () => ui.onStart()));
  panel.append(el('div', 'title-help', 'Klik kartu untuk main • 1–5 pilih kartu • Spasi akhiri giliran • Esc jeda/bantuan'));
  const fan = el('div', 'title-fan');
  for (const id of ['api-1', 'ombak-2', 'daun-1', 'batu-2', 'api-7']) {
    const def = cardById(id);
    if (def) fan.append(cardNode(def, 'mini', {}));
  }
  panel.append(fan);
  o.append(panel);
}

/** MENANG: skor besar, bintang 1–3, statistik lengkap, main lagi. */
export function showWin(game, ui) {
  const o = clearOverlay();
  if (!o) return;
  const s = game.state;
  const stars = starsForLife(s.player.life);
  const panel = el('div', 'screen-panel win-panel');
  panel.append(el('div', 'win-kicker', '🏆  PUSAKA JATUH KE TANGANMU  🏆'));
  panel.append(el('h1', 'win-title', 'MENANG!'));
  panel.append(el('div', 'win-sub', 'Raja Bayang tumbang — pendopo kembali tenang.'));
  panel.append(el('div', 'win-stars', '★'.repeat(stars) + '☆'.repeat(3 - stars)));
  panel.append(el('div', 'win-score-label', 'SKOR AKHIR'));
  panel.append(el('div', 'win-score', String(s.score)));
  const stats = el('div', 'stat-grid');
  const rows = [
    ['Ronde', '3 / 3'],
    ['Life sisa', `${s.player.life} / ${s.player.maxLife}`],
    ['Kartu dimainkan', String(s.cardsPlayed)],
    ['Damage diberikan', String(s.damageDealt)],
    ['Deck akhir', `${s.player.deck.length + s.player.hand.length + s.player.discard.length} kartu`],
  ];
  for (const [k, v] of rows) {
    stats.append(el('div', 'stat-key', k));
    stats.append(el('div', 'stat-val', v));
  }
  panel.append(stats);
  panel.append(bigButton('🔄  MAIN LAGI', () => ui.onRestart()));
  o.append(panel);
}

/** KALAH: life 0, ronde tercapai, skor, coba lagi. */
export function showLoss(game, ui) {
  const o = clearOverlay();
  if (!o) return;
  const s = game.state;
  const panel = el('div', 'screen-panel loss-panel');
  panel.append(el('div', 'loss-kicker', '💀  PUSAKA LEPAS DARI GENGGAMAN  💀'));
  panel.append(el('h1', 'loss-title', 'KALAH'));
  panel.append(el('div', 'loss-sub', `${s.enemy.name} menang di ronde ${s.round} — pendopo masih menunggumu.`));
  const lives = el('div', 'loss-lives');
  lives.append(el('div', 'loss-life you', `KAMU\n0 ❤️`));
  lives.append(el('div', 'loss-vs', 'VS'));
  lives.append(el('div', 'loss-life foe', `${s.enemy.name.toUpperCase()}\n${s.enemy.life} ❤️`));
  panel.append(lives);
  panel.append(el('div', 'loss-round', `Ronde tercapai: ${s.round} / 3`));
  panel.append(el('div', 'loss-score', `Skor: ${s.score}`));
  panel.append(bigButton('🔄  COBA LAGI', () => ui.onRestart()));
  o.append(panel);
}

/** DRAFT: pilih 1 dari 3 kartu hadiah antar ronde. */
export function showDraft(game, choices, ui) {
  const o = clearOverlay();
  if (!o) return;
  const s = game.state;
  const panel = el('div', 'screen-panel draft-panel');
  panel.append(el('div', 'draft-kicker', `🎁  HADIAH RONDE ${s.round} — ${s.enemy.name} TUMBANG!`));
  panel.append(el('h1', 'draft-title', 'PILIH 1 KARTU PUSAKA'));
  panel.append(el('div', 'draft-sub', `Kartu masuk ke deckmu • Pulih +${CONFIG.healBetweenRounds} life • Energi +1 ronde berikut`));
  const row = el('div', 'draft-row');
  for (const def of choices) {
    const wrap = el('div', 'draft-card');
    wrap.append(cardNode(def, 'big', {
      onClick: () => ui.onDraftPick(def.id),
    }));
    row.append(wrap);
  }
  panel.append(row);
  o.append(panel);
}

/** JEDA / BANTUAN: cara main + tombol lanjut. */
export function showPause(ui) {
  const o = clearOverlay();
  if (!o) return;
  const panel = el('div', 'screen-panel pause-panel');
  panel.append(el('h1', 'pause-title', '⏸️  JEDA'));
  const help = el('div', 'help-list');
  const lines = [
    ['🎯 Tujuan', 'Kalahkan 3 lawan: Siluman Kabut → Ratu Ombak → Raja Bayang.'],
    ['🃏 Main kartu', 'Klik kartu di tanganmu (atau tekan 1–5). Kartu butuh energi; energi terisi tiap giliran.'],
    ['🔥 Resonansi', 'Mainkan kartu suit yang sama berturut-turut: kartu ke-2 +2, ke-3 +4, dan seterusnya.'],
    ['👁️ Niat lawan', 'Lawan selalu mengumumkan aksinya (“SERANG 7”) — rencanakan perisai atau seranganmu.'],
    ['⏎ Akhiri giliran', 'Tombol AKHIRI GILIRAN atau Spasi. Hand dibuang, lalu lawan bergerak, lalu ambil 5 kartu baru.'],
    ['🎁 Antar ronde', 'Pilih 1 dari 3 kartu hadiah, pulih 6 life, energi naik 1.'],
  ];
  for (const [k, v] of lines) {
    const row = el('div', 'help-row');
    row.append(el('span', 'help-key', k));
    row.append(el('span', 'help-val', v));
    help.append(row);
  }
  panel.append(help);
  panel.append(bigButton('▶  LANJUTKAN DUEL', () => ui.onResume()));
  o.append(panel);
}

/** Tutup overlay apa pun (kembali ke meja). */
export function hideOverlay() {
  clearOverlay();
}
