// Cifra data/hevy.json, strava.json y horario.json en data/datos.bin y lo publica en GitHub Pages.
// Mismo formato que Patrimonio. La contraseña está en clave.txt (ignorado por git) y nunca se sube.
// Uso: node cifrar.js            (cifra y publica)
//      node cifrar.js --no-push  (solo cifra)
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const { webcrypto: { subtle }, randomBytes } = require('crypto');

const DIR = process.env.ENTRENO_DIR || __dirname;
const DATA = path.join(DIR, 'data');
const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8')); } catch { return null; } };
const git = (...a) => execFileSync('git', a, { cwd: DIR, encoding: 'utf8' }).trim();

// salt(16) | iv(12) | AES-256-GCM, clave = PBKDF2-SHA256(contraseña, salt, 250k)
async function encrypt(buf, password) {
  const salt = randomBytes(16), iv = randomBytes(12);
  const base = await subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 250000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt']);
  return Buffer.concat([salt, iv, new Uint8Array(await subtle.encrypt({ name: 'AES-GCM', iv }, key, buf))]);
}

(async () => {
  const password = fs.readFileSync(path.join(DIR, 'clave.txt'), 'utf8').trim();
  if (password.length < 12) throw new Error('clave.txt: usa al menos 12 caracteres (ejecuta poner-clave.ps1)');
  const payload = { hevy: read('hevy.json'), strava: read('strava.json'), horario: read('horario.json') };
  fs.writeFileSync(path.join(DATA, 'datos.bin'), await encrypt(Buffer.from(JSON.stringify(payload)), password));
  console.log(`Cifrado: ${payload.hevy?.workouts.length ?? 0} entrenos de Hevy, ${payload.strava?.activities.length ?? 0} actividades de Strava`);
  if (process.argv.includes('--no-push')) return;
  git('add', 'data/datos.bin');
  if (!git('status', '--porcelain', 'data')) return console.log('Sin cambios que publicar');
  // Un único commit de datos que se va reescribiendo, para que el repo no crezca con cada sincronización
  const amend = git('log', '-1', '--format=%s') === 'Datos cifrados';
  git('commit', '-q', ...(amend ? ['--amend'] : []), '-m', 'Datos cifrados');
  git('push', '-q', '--force-with-lease', 'origin', 'HEAD:main');
  console.log('Publicado en GitHub Pages');
})().catch((e) => { console.error('Error:', e.message); process.exit(1); });
