// Copie db.seed.json vers db.json si db.json n'existe pas encore,
// ou toujours si on lance le script avec --reset.
// db.json est modifié par json-server (POST/PUT/DELETE) : il n'est pas versionné.
import { copyFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = dirname(fileURLToPath(import.meta.url));
const seed = join(dir, 'db.seed.json');
const db = join(dir, 'db.json');
const reset = process.argv.includes('--reset');

if (reset || !existsSync(db)) {
  copyFileSync(seed, db);
  console.log(reset ? 'Base de données réinitialisée.' : 'db.json créé à partir de db.seed.json.');
}
