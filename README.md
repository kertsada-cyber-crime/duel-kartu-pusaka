# DUEL PUSAKA — Kartu Warisan Nusantara

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/kertsada-cyber-crime/duel-kartu-pusaka/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/kertsada-cyber-crime/duel-kartu-pusaka/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

Game kartu duel orisinal untuk bounty make.fun **"Make the best card game"**
($100). Dimainkan di desktop Chrome, mouse dan keyboard, tanpa network —
semua file statis di `game/`.

## Cara main

Di pendopo tua Nusantara, dua pendekar kartu bertarung dengan kartu pusaka
empat unsur — **Api 🔥, Ombak 🌊, Daun 🍃, Batu ⛰️**. Kalahkan tiga lawan
berturut-turut: **Siluman Kabut → Ratu Ombak → Raja Bayang**.

- **Main kartu:** klik kartu di tanganmu (atau tekan `1–5`), klik lagi untuk
  memainkannya. Tiap kartu butuh energi; energi terisi penuh tiap giliran.
- **Resonansi:** mainkan kartu suit yang sama berturut-turut dalam satu
  giliran — kartu ke-2 +2 kekuatan, ke-3 +4, dan seterusnya. Ganti suit,
  rantai putus.
- **Niat lawan terbuka:** lawan selalu mengumumkan aksinya giliran berikut
  (`SERANG 7`, `PERISAI 6`, `TRIK`) — rencanakan perisai atau seranganmu.
- **Akhiri giliran:** tombol **AKHIRI GILIRAN** atau `Spasi`. Hand dibuang,
  lawan bergerak, lalu ambil 5 kartu baru.
- **Antar ronde:** pilih 1 dari 3 kartu hadiah (masuk deck), pulih +6 life,
  energi naik +1 ronde berikut.
- **Menang/kalah:** kalahkan Raja Bayang untuk menang. Life 0 berarti kalah.
- **Jeda/bantuan:** `Esc`. Suara WebAudio sintetis (tanpa file audio).

## Struktur

| File | Tugas |
|---|---|
| `game/index.html` | Halaman game |
| `game/styles.css` | Meja pendopo, kartu, HUD, layar |
| `game/src/config.js` | Tuning: life, energi, ronde, suit |
| `game/src/cards.js` | 36 kartu orisinal (4 suit × 9) |
| `game/src/deck.js` | Zona deck/hand/discard, RNG bibit |
| `game/src/combat.js` | Damage, perisai, resonansi |
| `game/src/ai.js` | 3 lawan + intent + heuristik |
| `game/src/draft.js` | Hadiah antar ronde |
| `game/src/render.js` | Meja, kartu, HUD, log |
| `game/src/screens.js` | Title / menang / kalah / draft / jeda |
| `game/src/sound.js` | WebAudio sintetis |
| `game/src/shots.js` | State deterministik `?shot=` |
| `game/src/main.js` | Mesin state + input mouse & keyboard |
| `main.ts` | Menyerahkan game + screenshot + dossier |
| `serve.ts` | Server statis lokal untuk main/uji |
| `test.mjs` | Uji logika (bot acak 1.000 giliran) |

## Uji

```sh
node test.mjs            # uji logika: 26 cek (bot acak 1.000 giliran)
node serve.ts --port 8123
node take-shots.js screenshots/   # 4 screenshot 1280x480
```

Screenshot deterministik: `?shot=cover|title|win|loss&seed=1` — render asli
dari kode game, bukan mockup.

## Lisensi

MIT — lihat `LICENSE`.
