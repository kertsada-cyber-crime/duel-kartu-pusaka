// render.js — meja, kartu, HUD, dan log. DOM saja, tanpa canvas.
// renderTable(game, ui) menggambar ulang seluruh meja dari state; dipanggil tiap perubahan state.
import { SUITS, CONFIG } from './config.js';
import { cardById } from './cards.js';

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}

/** Satu kartu sebagai elemen DOM. size: 'hand' | 'mini' | 'big'. */
export function cardNode(def, size, opts = {}) {
  const suit = SUITS[def.suit];
  const card = el('div', `card card-${size} suit-${def.suit}`);
  card.style.setProperty('--suit', suit.color);
  card.style.setProperty('--suit-dark', suit.dark);
  card.style.setProperty('--suit-glow', suit.glow);
  if (opts.selected) card.classList.add('selected');
  if (opts.playable) card.classList.add('playable');
  if (opts.disabled) card.classList.add('disabled');
  if (opts.dealDelay !== undefined) card.style.animationDelay = `${opts.dealDelay}ms`;

  const cost = el('div', 'card-cost', String(def.cost));
  cost.title = `Biaya energi: ${def.cost}`;
  const icon = el('div', 'card-suit', suit.icon);
  const suitName = el('div', 'card-suit-name', suit.name.toUpperCase());
  const name = el('div', 'card-name', def.name);
  const effect = el('div', 'card-text', def.text);
  const stats = el('div', 'card-stats');
  const atk = el('div', 'card-atk', def.atk > 0 ? `⚔️ ${def.atk}` : '—');
  const shd = el('div', 'card-shd', def.shield > 0 ? `🛡️ ${def.shield}` : '—');
  stats.append(atk, shd);
  card.append(cost, icon, suitName, name, effect, stats);
  if (opts.onClick) card.addEventListener('click', (e) => { e.stopPropagation(); opts.onClick(def, opts.uid); });
  return card;
}

/** Permata energi: terisi = emas menyala, kosong = abu-abu. */
function energyGems(energy, maxEnergy) {
  const wrap = el('div', 'energy');
  for (let i = 0; i < maxEnergy; i++) {
    wrap.append(el('span', i < energy ? 'gem on' : 'gem', '◆'));
  }
  wrap.append(el('span', 'energy-num', `${energy}/${maxEnergy}`));
  return wrap;
}

/** Bar life dengan angka besar. */
function lifeBlock(label, life, maxLife, shield, side) {
  const wrap = el('div', `life-block ${side}`);
  wrap.append(el('div', 'life-label', label));
  const row = el('div', 'life-row');
  const num = el('div', 'life-num', String(life));
  const bar = el('div', 'life-bar');
  const fill = el('div', 'life-fill');
  fill.style.width = `${Math.max(0, (life / maxLife) * 100)}%`;
  bar.append(fill);
  row.append(num, bar);
  wrap.append(row);
  const sub = el('div', 'life-sub', `❤️ ${life}/${maxLife}${shield > 0 ? `   🛡️ Perisai ${shield}` : ''}`);
  wrap.append(sub);
  return wrap;
}

/** Gambar ulang seluruh meja dari state permainan. */
export function renderTable(game, ui) {
  const root = document.getElementById('table');
  if (!root) return;
  root.innerHTML = '';
  const s = game.state;
  const p = s.player;
  const e = s.enemy;

  // ---- HUD atas: life pemain | ronde + intent | life lawan ----
  const hud = el('div', 'hud');
  hud.append(lifeBlock('KAMU — Pendekar Pusaka', p.life, p.maxLife, p.shield, 'left'));
  const mid = el('div', 'hud-mid');
  mid.append(el('div', 'round-label', `RONDE ${s.round} / 3`));
  mid.append(el('div', 'enemy-name', `${e.name} · ${e.title}`));
  const intent = el('div', 'intent');
  const intentIcon = e.intent ? (e.intent.kind === 'attack' ? '⚔️' : e.intent.kind === 'shield' ? '🛡️' : '✦') : '…';
  intent.append(el('span', 'intent-tag', 'NIAT LAWAN'));
  intent.append(el('span', 'intent-value', `${intentIcon} ${e.intent ? e.intent.label : '…'}`));
  mid.append(intent);
  hud.append(mid);
  hud.append(lifeBlock(e.name.toUpperCase(), e.life, e.maxLife, e.shield, 'right'));
  root.append(hud);

  // ---- Hand lawan: 4 kartu terbuka di atas meja ----
  const enemyRow = el('div', 'enemy-row');
  enemyRow.append(el('div', 'row-label', 'TANGAN LAWAN'));
  const enemyCards = el('div', 'enemy-cards');
  for (const inst of e.hand) {
    const def = cardById(inst.defId);
    if (def) enemyCards.append(cardNode(def, 'mini', { uid: inst.uid }));
  }
  if (e.hand.length === 0) enemyCards.append(el('div', 'empty-note', 'Lawan kehabisan kartu…'));
  enemyRow.append(enemyCards);
  root.append(enemyRow);

  // ---- Tengah meja: banner resonansi + log + kontrol ----
  const center = el('div', 'center-row');
  const logBox = el('div', 'log-box');
  logBox.append(el('div', 'log-title', '📜 LOG GILIRAN'));
  const lines = s.log.slice(-3);
  for (const line of lines) logBox.append(el('div', 'log-line', line));
  while (logBox.childElementCount < 4) logBox.append(el('div', 'log-line dim', '·'));
  center.append(logBox);

  const bannerWrap = el('div', 'banner-wrap');
  if (s.resonance.chain >= 2) {
    const suit = SUITS[s.resonance.suit];
    const banner = el('div', 'resonance-banner');
    banner.style.setProperty('--suit', suit.color);
    banner.append(el('span', 'banner-flame', suit.icon));
    banner.append(el('span', 'banner-text', `RESONANSI ${suit.name.toUpperCase()} ×${s.resonance.chain}!`));
    banner.append(el('span', 'banner-bonus', `+${s.resonance.bonus} kekuatan`));
    bannerWrap.append(banner);
  } else {
    bannerWrap.append(el('div', 'banner-hint', 'Mainkan 2 kartu suit sama berturut-turut → RESONANSI!'));
  }
  center.append(bannerWrap);

  const controls = el('div', 'controls');
  controls.append(energyGems(p.energy, p.maxEnergy));
  const decks = el('div', 'deck-counters');
  decks.append(el('span', 'deck-pill', `🂠 Deck ${p.deck.length}`));
  decks.append(el('span', 'deck-pill', `🗑️ Buang ${p.discard.length}`));
  decks.append(el('span', 'deck-pill score-pill', `★ Skor ${s.score}`));
  controls.append(decks);
  const endBtn = el('button', 'end-turn', 'AKHIRI GILIRAN ⏎');
  endBtn.addEventListener('click', () => ui.onEndTurn());
  controls.append(endBtn);
  const muteBtn = el('button', 'mute-btn', game.muted ? '🔇 Suara mati' : '🔊 Suara hidup');
  muteBtn.addEventListener('click', () => ui.onToggleMute());
  controls.append(muteBtn);
  center.append(controls);
  root.append(center);

  // ---- Hand pemain: kartu besar terbaca, cost kiri-atas selalu terlihat ----
  const handRow = el('div', 'player-row');
  handRow.append(el('div', 'row-label', 'TANGANMU — klik kartu untuk main (1–5)'));
  const hand = el('div', 'player-cards');
  p.hand.forEach((inst, i) => {
    const def = cardById(inst.defId);
    if (!def) return;
    hand.append(cardNode(def, 'hand', {
      uid: inst.uid,
      playable: def.cost <= p.energy,
      disabled: def.cost > p.energy,
      selected: s.selectedUid === inst.uid,
      dealDelay: i * 60,
      onClick: (d, uid) => ui.onCardClick(uid),
    }));
  });
  if (p.hand.length === 0) hand.append(el('div', 'empty-note', 'Hand kosong — akhiri giliran untuk ambil kartu.'));
  handRow.append(hand);
  root.append(handRow);
}

/** Angka melayang (damage / heal) di atas meja. */
export function showFloater(text, cls) {
  const layer = document.getElementById('floaters');
  if (!layer) return;
  const n = el('div', `floater ${cls}`, text);
  n.style.left = `${46 + Math.random() * 8}%`;
  n.style.top = '38%';
  layer.append(n);
  setTimeout(() => n.remove(), 1400);
}

/** Pesan singkat di tengah meja (mis. energi kurang). */
export function showToast(text) {
  const layer = document.getElementById('floaters');
  if (!layer) return;
  const n = el('div', 'toast', text);
  layer.append(n);
  setTimeout(() => n.remove(), 1600);
}
