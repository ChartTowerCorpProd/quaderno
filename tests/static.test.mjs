// Controlli statici sul programma pubblicato e sul repository.
// Si lanciano con: node tests/static.test.mjs
// Falliscono se: manca la CSP, compare uno script inline, l'app parla con host non previsti,
// le versioni non coincidono, o nel repository finiscono dati personali, chiavi o token.
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const APP = join(ROOT, 'app');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
let n = 0; const ok = (m) => { n++; console.log('ok', n, m); };

// 1. Content Security Policy e niente codice inline
const html = read('app/index.html');
const csp = (html.match(/http-equiv="Content-Security-Policy"\s+content="([^"]+)"/) || [])[1];
assert.ok(csp, 'manca la Content-Security-Policy');
const dir = Object.fromEntries(csp.split(';').map((d) => d.trim().split(/\s+/)).filter((d) => d[0]).map(([k, ...v]) => [k, v]));
assert.deepEqual(dir['default-src'], ["'none'"]);
assert.deepEqual(dir['script-src'], ["'self'"]);
assert.deepEqual(dir['connect-src'], ['https://api.github.com']);
assert.deepEqual(dir['base-uri'], ["'none'"]);
assert.deepEqual(dir['form-action'], ["'none'"]);
assert.deepEqual(dir['style-src'], ["'unsafe-inline'"], 'fogli di stile: solo quelli scritti nella pagina, nessuno esterno');
assert.ok(!dir['font-src'], 'nessun carattere esterno: si usano quelli del sistema');
for (const [k, v] of Object.entries(dir)) if (k !== 'connect-src') for (const s of v) assert.doesNotMatch(s, /^https?:|^\*/, `CSP: ${k} non deve ammettere host esterni (${s})`);
assert.doesNotMatch(html, /<link\b[^>]*href="https?:/i, 'risorsa esterna caricata da index.html');
ok('CSP presente e restrittiva, nessun host esterno oltre api.github.com');
assert.match(html, /<meta name="referrer" content="no-referrer">/); ok('referrer disattivato');
assert.match(html, /<html lang="it" translate="no">/, 'manca translate="no"');
assert.match(html, /<meta name="google" content="notranslate">/, 'manca <meta name="google" content="notranslate">');
ok('traduzione automatica disattivata (il testo non va a servizi di traduzione)');
const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
assert.ok(scripts.length >= 2);
for (const [, attrs, body] of scripts) {
  assert.match(attrs, /\bsrc="[\w.-]+\.js"/, 'script senza src locale');
  assert.equal(body.trim(), '', 'script inline');
}
assert.doesNotMatch(html, /\son[a-z]+\s*=/i, 'gestore di eventi inline');
ok('nessuno script né gestore inline in index.html');

// 2. Sintassi e funzioni pericolose
const js = { 'app/app.js': read('app/app.js'), 'app/core.js': read('app/core.js'), 'app/sw.js': read('app/sw.js') };
for (const [p, src] of Object.entries(js)) {
  new Function(src); // solo parsing: lancia se la sintassi è rotta
  assert.doesNotMatch(src, /\beval\s*\(|new\s+Function\s*\(|document\.write\s*\(|setTimeout\s*\(\s*['"`]/, p + ': funzione pericolosa');
}
ok('sintassi valida, nessun eval / new Function / document.write');

// 3. Gli unici indirizzi esterni sono quelli previsti
// api.github.com: dati · github.com e claude.ai: solo link da aprire (la CSP blocca comunque ogni altra connessione)
const allowed = [/^https:\/\/api\.github\.com(\/|$)/, /^https:\/\/github\.com(\/|$)/, /^https:\/\/claude\.ai(\/|$)/];
for (const [p, src] of Object.entries({ ...js, 'app/index.html': html })) {
  for (const [u] of src.matchAll(/https?:\/\/[^\s'"`)<>;,]+/g)) {
    if (u.startsWith('http://www.w3.org/') || u.startsWith('http://schemas.openxmlformats.org/') || u.startsWith('http://schemas.microsoft.com/') || u.startsWith('http://purl.org/')) continue; // namespace XML/SVG, non sono richieste
    assert.ok(allowed.some((r) => r.test(u)), `${p}: indirizzo non previsto ${u}`);
  }
}
ok('nessun indirizzo esterno non previsto');

// 4. Manifest e file della shell offline
const man = JSON.parse(read('app/manifest.webmanifest'));
for (const i of man.icons) assert.ok(existsSync(join(APP, i.src)), 'icona mancante ' + i.src);
const shell = [...js['app/sw.js'].matchAll(/'(\.\/[^']*)'/g)].map((m) => m[1]).filter((s) => s !== './');
assert.ok(shell.length >= 4);
for (const s of shell) assert.ok(existsSync(join(APP, s)), 'file della shell mancante ' + s);
ok('manifest valido, icone e file offline presenti');

// 5. Versione coerente tra app, service worker e CHANGELOG
const ver = (js['app/app.js'].match(/const VERSIONE='(\d+\.\d+\.\d+)'/) || [])[1];
assert.ok(ver, 'VERSIONE mancante in app.js');
assert.match(js['app/sw.js'], new RegExp(`const CACHE = 'quaderno-${ver.replace(/\./g, '\\.')}'`), 'il nome della cache del service worker deve contenere la versione ' + ver);
assert.match(read('CHANGELOG.md'), new RegExp(`## \\[${ver.replace(/\./g, '\\.')}\\]`), 'CHANGELOG senza la versione ' + ver);
ok('versione ' + ver + ' coerente');

// 5b. I file da sincronizzare si indicano solo con i percorsi previsti (QB.FILE, QB.dayFile, QB.tradeFile)
const appSrc = js['app/app.js'];
assert.doesNotMatch(appSrc, /mark\(\s*['"`][^'"`]*['"`]\s*\+/, 'percorso costruito a mano in mark(): usa QB.dayFile o QB.tradeFile');
for (const [, p] of appSrc.matchAll(/mark\(\s*'([^']*)'\s*\)/g)) assert.match(p, /^dati\/(config|conti|libro|mentore|note)\.enc$/, 'percorso non previsto in mark(): ' + p);
ok('percorsi dei file da sincronizzare coerenti');

// 5c. I valori letti dai dati e inseriti negli attributi HTML passano da esc()
const nonEscapati = [...appSrc.matchAll(/(?:value|data-[\w-]+|title|aria-label)="\$\{(?!esc\()[A-Za-z_$][\w$]*\.[^}]*\}/g)].map((m) => m[0]);
assert.deepEqual(nonEscapati, [], 'attributo con un valore dei dati non escapato: ' + nonEscapati.join(' · '));
ok('valori dei dati negli attributi sempre escapati');

// 5d. L'app non si avvia dentro la pagina di un altro sito
assert.match(appSrc, /function boot\(\)\{if\(window\.top!==window\.self\)\{[^}]*return\}/, 'manca il blocco dei frame all\'avvio');
ok('nessun avvio dentro un frame');

// 5e. Workflow: azioni fissate allo SHA del commit, permessi minimi, niente pull_request_target
for (const wf of readdirSync(join(ROOT, '.github/workflows')).filter((f) => /\.ya?ml$/.test(f))) {
  const y = read('.github/workflows/' + wf);
  for (const [, u] of y.matchAll(/uses:\s*(\S+)/g)) assert.match(u, /^actions\/[\w.-]+@[0-9a-f]{40}$/, `${wf}: azione non di GitHub o non fissata allo SHA: ${u}`);
  assert.doesNotMatch(y, /pull_request_target|workflow_run/, `${wf}: evento pericoloso`);
  assert.match(y, /^permissions:\s*\n\s+contents: read\s*$/m, `${wf}: servono permessi minimi in cima al file`);
  assert.equal((y.match(/actions\/checkout@/g) || []).length, (y.match(/persist-credentials: false/g) || []).length, `${wf}: checkout senza persist-credentials: false`);
}
ok('workflow: azioni fissate allo SHA, permessi minimi');

// 5f. L'indirizzo dell'app nei documenti è quello vero (un dominio sbagliato potrebbe essere registrato da altri)
for (const doc of ['README.md', 'docs/GUIDA.md', 'docs/SICUREZZA.md']) {
  for (const [d] of read(doc).matchAll(/[\w-]+\.github\.io/gi)) assert.equal(d.toLowerCase(), 'charttowercorpprod.github.io', `${doc}: dominio Pages sbagliato ${d}`);
}
ok('indirizzo dell\'app corretto nei documenti');

// 6. Nessun dato personale, chiave o token nel repository pubblico
const SKIP = new Set(['.git', 'node_modules']);
const files = [];
(function walk(d) {
  for (const f of readdirSync(d)) {
    if (SKIP.has(f)) continue;
    const p = join(d, f);
    statSync(p).isDirectory() ? walk(p) : files.push(relative(ROOT, p).split('\\').join('/'));
  }
})(ROOT);
const vietati = [/(^|\/)privato\//, /dati-iniziali.*\.json$/i, /\.enc$/i, /(^|\/)chiave\.json$/i, /kit-di-recupero/i, /(^|\/)mt5\/.*\.csv$/i, /(^|\/)dati\//, /\.(xlsx|pem|key|p12|env)$/i];
for (const f of files) for (const r of vietati) assert.doesNotMatch(f, r, 'file che non deve stare nel repository pubblico: ' + f);
const segreti = [
  [/github_pat_[A-Za-z0-9_]{20,}/, 'token GitHub'], [/\bgh[pousr]_[A-Za-z0-9]{30,}/, 'token GitHub'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'chiave privata'], [/"tipo"\s*:\s*"dati-iniziali"/, 'dati iniziali personali'],
  [/"recupero"\s*:\s*\{\s*"kdf"/, 'chiave dati avvolta'], [/\b([A-HJ-NP-Z2-9]{5}-){4}[A-HJ-NP-Z2-9]{5}\b/, 'codice di recupero'],
];
for (const f of files) {
  if (/\.(png|ico|jpg|webp)$/i.test(f)) continue;
  const src = readFileSync(join(ROOT, f), 'utf8');
  for (const [r, what] of segreti) assert.doesNotMatch(src, r, `${f}: sembra contenere ${what}`);
}
ok(files.length + ' file controllati: nessun dato personale, chiave o token');

console.log(`\n${n} controlli superati`);
