// cards.js — 36 kartu pusaka orisinal (4 suit x 9), ditulis dari nol.
// Efek kartu: atk = serang lawan, shield = perisai diri, draw = ambil kartu,
// heal = pulih life. Resonansi (lihat combat.js) menambah atk kartu berantai suit sama.
export const CARDS = [
  // ---- API (merah): serang langsung ----
  { id: 'api-1', name: 'Pukulan Bara', suit: 'api', cost: 1, atk: 4, shield: 0, draw: 0, heal: 0, text: 'Serang 4.' },
  { id: 'api-2', name: 'Lidah Api', suit: 'api', cost: 1, atk: 3, shield: 0, draw: 1, heal: 0, text: 'Serang 3. Ambil 1 kartu.' },
  { id: 'api-3', name: 'Tombak Membara', suit: 'api', cost: 2, atk: 7, shield: 0, draw: 0, heal: 0, text: 'Serang 7.' },
  { id: 'api-4', name: 'Hujan Abu', suit: 'api', cost: 2, atk: 5, shield: 2, draw: 0, heal: 0, text: 'Serang 5. Perisai 2.' },
  { id: 'api-5', name: 'Nyala Ganda', suit: 'api', cost: 2, atk: 6, shield: 0, draw: 1, heal: 0, text: 'Serang 6. Ambil 1 kartu.' },
  { id: 'api-6', name: 'Amuk Bara', suit: 'api', cost: 3, atk: 9, shield: 0, draw: 0, heal: 0, text: 'Serang 9.' },
  { id: 'api-7', name: 'Pusaka Leluhur', suit: 'api', cost: 3, atk: 6, shield: 0, draw: 0, heal: 0, text: 'Serang 6. Serang 10 bila resonansi ≥ 2.' },
  { id: 'api-8', name: 'Letusan Gunung', suit: 'api', cost: 3, atk: 8, shield: 3, draw: 0, heal: 0, text: 'Serang 8. Perisai 3.' },
  { id: 'api-9', name: 'Api Abadi', suit: 'api', cost: 4, atk: 12, shield: 0, draw: 0, heal: 0, text: 'Serang 12. Api yang tak padam.' },

  // ---- OMBAK (biru): draw & kontrol ----
  { id: 'ombak-1', name: 'Tarian Kunang', suit: 'ombak', cost: 1, atk: 2, shield: 0, draw: 1, heal: 0, text: 'Serang 2. Ambil 1 kartu.' },
  { id: 'ombak-2', name: 'Gelombang Pasang', suit: 'ombak', cost: 2, atk: 0, shield: 0, draw: 2, heal: 0, text: 'Ambil 2 kartu.' },
  { id: 'ombak-3', name: 'Arus Deras', suit: 'ombak', cost: 1, atk: 3, shield: 3, draw: 0, heal: 0, text: 'Serang 3. Perisai 3.' },
  { id: 'ombak-4', name: 'Samudra Tenang', suit: 'ombak', cost: 2, atk: 0, shield: 0, draw: 1, heal: 4, text: 'Ambil 1 kartu. Pulih 4.' },
  { id: 'ombak-5', name: 'Pusaran Air', suit: 'ombak', cost: 2, atk: 5, shield: 0, draw: 1, heal: 0, text: 'Serang 5. Ambil 1 kartu.' },
  { id: 'ombak-6', name: 'Badai Laut', suit: 'ombak', cost: 3, atk: 8, shield: 0, draw: 1, heal: 0, text: 'Serang 8. Ambil 1 kartu.' },
  { id: 'ombak-7', name: 'Embun Pagi', suit: 'ombak', cost: 1, atk: 0, shield: 4, draw: 1, heal: 0, text: 'Perisai 4. Ambil 1 kartu.' },
  { id: 'ombak-8', name: 'Ombak Raksasa', suit: 'ombak', cost: 3, atk: 10, shield: 0, draw: 0, heal: 0, text: 'Serang 10.' },
  { id: 'ombak-9', name: 'Telaga Suci', suit: 'ombak', cost: 3, atk: 0, shield: 6, draw: 2, heal: 0, text: 'Perisai 6. Ambil 2 kartu.' },

  // ---- DAUN (hijau): perisai & pulih ----
  { id: 'daun-1', name: 'Akar Pelindung', suit: 'daun', cost: 1, atk: 0, shield: 5, draw: 0, heal: 0, text: 'Perisai 5.' },
  { id: 'daun-2', name: 'Daun Tajam', suit: 'daun', cost: 1, atk: 3, shield: 2, draw: 0, heal: 0, text: 'Serang 3. Perisai 2.' },
  { id: 'daun-3', name: 'Tunas Baru', suit: 'daun', cost: 1, atk: 0, shield: 2, draw: 0, heal: 3, text: 'Perisai 2. Pulih 3.' },
  { id: 'daun-4', name: 'Hutan Rimbun', suit: 'daun', cost: 2, atk: 0, shield: 8, draw: 0, heal: 0, text: 'Perisai 8.' },
  { id: 'daun-5', name: 'Ranting Berduri', suit: 'daun', cost: 2, atk: 6, shield: 4, draw: 0, heal: 0, text: 'Serang 6. Perisai 4.' },
  { id: 'daun-6', name: 'Bunga Mekar', suit: 'daun', cost: 2, atk: 0, shield: 3, draw: 1, heal: 3, text: 'Perisai 3. Ambil 1. Pulih 3.' },
  { id: 'daun-7', name: 'Pohon Keramat', suit: 'daun', cost: 3, atk: 0, shield: 12, draw: 0, heal: 0, text: 'Perisai 12.' },
  { id: 'daun-8', name: 'Badai Daun', suit: 'daun', cost: 3, atk: 9, shield: 5, draw: 0, heal: 0, text: 'Serang 9. Perisai 5.' },
  { id: 'daun-9', name: 'Rimba Abadi', suit: 'daun', cost: 4, atk: 7, shield: 7, draw: 0, heal: 5, text: 'Serang 7. Perisai 7. Pulih 5.' },

  // ---- BATU (amber): serang berat + perisai ----
  { id: 'batu-1', name: 'Kerikil Tajam', suit: 'batu', cost: 1, atk: 3, shield: 1, draw: 0, heal: 0, text: 'Serang 3. Perisai 1.' },
  { id: 'batu-2', name: 'Hantaman Karang', suit: 'batu', cost: 3, atk: 7, shield: 2, draw: 0, heal: 0, text: 'Serang 7. Perisai 2.' },
  { id: 'batu-3', name: 'Dinding Batu', suit: 'batu', cost: 2, atk: 0, shield: 9, draw: 0, heal: 0, text: 'Perisai 9.' },
  { id: 'batu-4', name: 'Palu Raksasa', suit: 'batu', cost: 2, atk: 6, shield: 0, draw: 0, heal: 0, text: 'Serang 6.' },
  { id: 'batu-5', name: 'Longsoran', suit: 'batu', cost: 3, atk: 8, shield: 4, draw: 0, heal: 0, text: 'Serang 8. Perisai 4.' },
  { id: 'batu-6', name: 'Batu Permata', suit: 'batu', cost: 2, atk: 4, shield: 4, draw: 1, heal: 0, text: 'Serang 4. Perisai 4. Ambil 1.' },
  { id: 'batu-7', name: 'Gunung Berdiri', suit: 'batu', cost: 3, atk: 0, shield: 11, draw: 0, heal: 2, text: 'Perisai 11. Pulih 2.' },
  { id: 'batu-8', name: 'Meteor Kecil', suit: 'batu', cost: 4, atk: 11, shield: 0, draw: 0, heal: 0, text: 'Serang 11.' },
  { id: 'batu-9', name: 'Benteng Pusaka', suit: 'batu', cost: 4, atk: 6, shield: 10, draw: 0, heal: 0, text: 'Serang 6. Perisai 10.' },
];

export const CARD_MAP = new Map(CARDS.map((c) => [c.id, c]));

/** Deck awal pemain: 24 kartu (6 per suit), campuran serang/perisai/draw. */
export const STARTER_DECK = [
  'api-1', 'api-1', 'api-2', 'api-3', 'api-4', 'api-5',
  'ombak-1', 'ombak-2', 'ombak-3', 'ombak-4', 'ombak-5', 'ombak-7',
  'daun-1', 'daun-1', 'daun-2', 'daun-3', 'daun-4', 'daun-5',
  'batu-1', 'batu-2', 'batu-3', 'batu-4', 'batu-5', 'batu-6',
];

/** Deck tiap lawan: campuran suit yang menonjolkan gayanya. */
export const ENEMY_DECKS = {
  kabut: ['api-1', 'api-2', 'api-3', 'ombak-1', 'ombak-3', 'daun-1', 'daun-2', 'batu-1', 'batu-4', 'api-4', 'ombak-5', 'daun-5', 'batu-3', 'api-5'],
  ombak: ['ombak-1', 'ombak-2', 'ombak-3', 'ombak-5', 'ombak-6', 'ombak-8', 'api-2', 'api-3', 'api-5', 'daun-2', 'daun-6', 'batu-4', 'batu-6', 'ombak-4', 'ombak-7', 'api-6'],
  bayang: ['api-3', 'api-6', 'api-8', 'api-9', 'ombak-6', 'ombak-8', 'daun-8', 'daun-7', 'batu-5', 'batu-8', 'batu-9', 'api-4', 'ombak-5', 'daun-5', 'batu-2', 'api-5', 'ombak-9', 'daun-9'],
};

/** Cari definisi kartu dari id; null bila tidak ada. */
export function cardById(id) {
  return CARD_MAP.get(id) ?? null;
}
