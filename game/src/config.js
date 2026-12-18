// config.js — tuning DUEL PUSAKA: life, energi, ronde, dan empat suit pusaka.
// Satu-satunya tempat angka penyeimbang tinggal; logika di file lain hanya membaca CONFIG.
export const CONFIG = {
  playerMaxLife: 30,
  playerStartLife: 30,
  handSize: 5,
  maxHand: 8,
  startDeckSize: 24,
  healBetweenRounds: 6,
  energyByRound: [3, 4, 5],
  scorePerLife: 100,
  scorePerRound: 500,
  scorePerCardPlayed: 10,
  resonanceBonusPerChain: 2,
};

// Empat suit pusaka. Warna DAN bentuk membedakan suit, bukan teks saja:
// Api = lidah api merah, Ombak = gelombang biru, Daun = daun hijau, Batu = gunung amber.
export const SUITS = {
  api: { id: 'api', name: 'Api', icon: '🔥', color: '#e5484d', dark: '#8f1d22', glow: 'rgba(229,72,77,0.55)' },
  ombak: { id: 'ombak', name: 'Ombak', icon: '🌊', color: '#2f7fe0', dark: '#174a8f', glow: 'rgba(47,127,224,0.55)' },
  daun: { id: 'daun', name: 'Daun', icon: '🍃', color: '#2fae5f', dark: '#145c31', glow: 'rgba(47,174,95,0.55)' },
  batu: { id: 'batu', name: 'Batu', icon: '⛰️', color: '#e0a02f', dark: '#8a5f10', glow: 'rgba(224,160,47,0.55)' },
};

// Tiga lawan kampanye, makin kuat. energy lawan = 3 + ronde - 1.
export const ENEMIES = [
  {
    id: 'kabut', name: 'Siluman Kabut', title: 'Penjaga Kabut Pendopo',
    life: 20, deckSize: 14, handSize: 3,
    intro: 'Kabut menebal. Siluman Kabut menantimu di ronde pertama.',
    color: '#9aa7b8',
  },
  {
    id: 'ombak', name: 'Ratu Ombak', title: 'Penguasa Pasang Surut',
    life: 30, deckSize: 16, handSize: 4,
    intro: 'Air pasang naik. Ratu Ombak membaca setiap gerakmu.',
    color: '#2f7fe0',
  },
  {
    id: 'bayang', name: 'Raja Bayang', title: 'Raja Terakhir Pendopo',
    life: 40, deckSize: 18, handSize: 4,
    intro: 'Bayang menelan cahaya. Kalahkan Raja Bayang dan pusaka jadi milikmu.',
    color: '#8a5cf6',
  },
];

// Bintang kemenangan dari life sisa saat Raja Bayang tumbang.
export function starsForLife(life) {
  if (life >= 20) return 3;
  if (life >= 10) return 2;
  return 1;
}
