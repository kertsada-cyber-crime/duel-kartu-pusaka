// main.ts — program penyerahan DUEL PUSAKA (Node 22, standard library only).
// Menyalin game/ dan screenshots/ dari repo ini ke /output lalu menulis
// /output/dossier.json dengan buildDossier dari vendor/makefun-game.ts.
// Di luar grader, MAKEFUN_OUTPUT_DIR menggantikan /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Program berjalan dua kali dan kedua run harus menulis byte yang sama:
// tidak ada waktu, acak, atau urutan direktori yang tidak diurutkan di sini.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Berhenti lebih awal dengan pesan yang jelas bila screenshots/ kosong:
// buildDossier akan menolak juga, tapi pesan ini menyebut langsung penyebabnya.
const shotDir = join(here, 'screenshots');
const shotNames = existsSync(shotDir)
  ? readdirSync(shotDir).filter((n) => !n.startsWith('.') && statSync(join(shotDir, n)).isFile())
  : [];
if (shotNames.length === 0) {
  console.error('main.ts: no dossier.json written: screenshots/ holds no image (the first by name is the cover)');
  process.exitCode = 1;
} else {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Cap penilai (gate.json bounty ini): hanya text_max_bytes yang membentuk byte;
// cap lain menolak entri yang penilai pun akan tolak.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`main.ts: wrote ${out}/dossier.json (${shotNames.length} screenshots: ${shotNames.sort().join(', ')})`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
