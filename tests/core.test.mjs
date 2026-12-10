// Test automatici delle funzioni di base. Si lanciano con: node tests/core.test.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
const ctx = { crypto: globalThis.crypto, TextEncoder, TextDecoder, btoa, atob, globalThis: {} };
ctx.globalThis = ctx;
vm.createContext(ctx);
vm.runInContext(readFileSync(new URL('../app/core.js', import.meta.url), 'utf8'), ctx);
const QB = ctx.QB;
let n = 0; const ok = (m) => { n++; console.log('ok', n, m); };

// cifratura: andata e ritorno, contesto (AAD) vincolante, manomissione rilevata
const dek = QB.newDataKey();
const box = await QB.sealText(dek, 'diario segreto', 'dati/note.enc');
assert.equal(await QB.openText(dek, box, 'dati/note.enc'), 'diario segreto'); ok('AES-256-GCM andata e ritorno');
await assert.rejects(QB.openText(dek, box, 'dati/altro.enc')); ok('file spostato di percorso: rifiutato');
const bad = { ...box, ct: box.ct.slice(0, -4) + (box.ct.slice(-4) === 'AAAA' ? 'BBBB' : 'AAAA') };
await assert.rejects(QB.openText(dek, bad, 'dati/note.enc')); ok('contenuto manomesso: rifiutato');
assert.notEqual((await QB.sealText(dek, 'x', 'a')).iv, (await QB.sealText(dek, 'x', 'a')).iv); ok('IV sempre diverso');
await assert.rejects(QB.openText(QB.newDataKey(), box, 'dati/note.enc')); ok('chiave sbagliata: rifiutato');

// codice di recupero e avvolgimento della chiave
const code = QB.recoveryCode();
assert.match(code, /^([A-HJ-NP-Z2-9]{5}-){4}[A-HJ-NP-Z2-9]{5}$/); ok('codice di recupero ben formato (125 bit)');
assert.equal(QB.normCode(code.toLowerCase().replace(/-/g, ' ')), code); ok('codice normalizzato da input libero');
const w = await QB.wrapWithSecret(dek, code, 'chiave-dati/recupero');
assert.equal(w.iter, 600000);
assert.deepEqual([...await QB.unwrapWithSecret(w, code, 'chiave-dati/recupero')], [...dek]); ok('chiave dati recuperata con il codice');
await assert.rejects(QB.unwrapWithSecret(w, QB.recoveryCode(), 'chiave-dati/recupero')); ok('codice sbagliato: rifiutato');

// prova di chiave.json: legata al "recupero", non si può copiare accanto a un recupero scritto da altri
const kf = { recupero: w, prova: await QB.keyProof(dek, w) };
assert.equal(await QB.checkKeyProof(dek, kf), true); ok('prova di chiave.json valida');
const altroRec = await QB.wrapWithSecret(QB.newDataKey(), QB.recoveryCode(), 'chiave-dati/recupero');
assert.equal(await QB.checkKeyProof(dek, { recupero: altroRec, prova: kf.prova }), false); ok('prova copiata accanto a un altro recupero: rifiutata');
assert.equal(await QB.checkKeyProof(dek, { recupero: { ...w, ct: altroRec.ct }, prova: kf.prova }), false); ok('recupero modificato: rifiutato');
assert.equal(await QB.checkKeyProof(QB.newDataKey(), kf), false); ok('prova verificata con un\'altra chiave dati: rifiutata');
assert.equal(await QB.checkKeyProof(dek, { recupero: w }), false); ok('prova mancante: rifiutata');
const prfOut = QB.rnd(32), salt = QB.rnd(16);
const k1 = await QB.prfKey(prfOut, salt), k2 = await QB.prfKey(prfOut, salt);
assert.deepEqual([...k1], [...k2]); ok('chiave da impronta deterministica');

// unione a tre vie
const base = { r: { a: '06:45' }, q: { bene: '' } };
const loc = { r: { a: '06:45', b: '07:30' }, q: { bene: '' } };
const rem = { r: { a: '06:45' }, q: { bene: 'pazienza' } };
assert.equal(JSON.stringify(QB.merge3(base, loc, rem)), JSON.stringify({ r: { a: '06:45', b: '07:30' }, q: { bene: 'pazienza' } })); ok('modifiche di due dispositivi unite');
assert.equal(JSON.stringify(QB.merge3({ r: { a: 1, b: 1 } }, { r: { a: 1 } }, { r: { a: 1, b: 1 } })), JSON.stringify({ r: { a: 1 } })); ok('spunta tolta su un dispositivo resta tolta');

// dati letti da file o dal repository: nessuna chiave che tocchi i prototipi
const letto = QB.parseJSON('{"a":1,"__proto__":{"inquinato":true},"b":{"constructor":{"prototype":{"x":1}},"c":2}}');
assert.equal(letto.a, 1); assert.equal(letto.b.c, 2); assert.equal(letto.inquinato, undefined);
assert.deepEqual(Object.keys(letto), ['a', 'b']); assert.deepEqual(Object.keys(letto.b), ['c']); ok('JSON letto senza __proto__ / constructor / prototype');
const unito = QB.merge3({}, JSON.parse('{"a":1,"__proto__":{"y":1}}'), { b: 2 });
assert.equal(unito.y, undefined); assert.equal(unito.a, 1); assert.equal(unito.b, 2); ok('unione a tre vie ignora __proto__');

// percorsi dei file nel repository dei dati: ogni file scritto dall'app viene riconosciuto in lettura
assert.equal(QB.tradeFile('2026-11-30'), 'dati/trade-2026-11.enc'); assert.equal(QB.kindOf(QB.tradeFile('2026-11-30')), 'trades');
assert.equal(QB.dayFile('2026-12-06'), 'dati/giorni-2026-12.enc'); assert.equal(QB.kindOf(QB.dayFile('2026-12-06')), 'days');
for (const [k, p] of Object.entries(QB.FILE)) assert.equal(QB.kindOf(p), k);
assert.equal(QB.kindOf('mt5/12345678.csv'), 'mt5');
for (const p of ['trade/2026-11.json', 'chiave.json', 'README.md', 'dati/trade-2026-1.enc', '../dati/note.enc']) assert.equal(QB.kindOf(p), null);
ok('percorsi dei file del repository dati');

// abbinamento dei trade tra broker: simbolo senza suffisso, ora più vicina entro il limite
assert.deepEqual(['EURUSD.pr', 'eurusd.pa', 'XAUUSDm', 'NAS100-ECN', 'GER40_x', 'Gold', 'US30'].map(QB.normSym), ['EURUSD', 'EURUSD', 'XAUUSD', 'NAS100', 'GER40', 'GOLD', 'US30']);
assert.equal(QB.closest([{ h: '10:40', id: 1 }, { h: '10:05', id: 2 }, { h: '13:00', id: 3 }], '10:00', 90).id, 2);
assert.equal(QB.closest([{ h: '13:00' }], '10:00', 90), null);
ok('abbinamento dei trade tra broker');

// markdown: niente HTML iniettabile
const h = QB.md('# Titolo\n<script>alert(1)</script> **ok** [x](javascript:alert(1)) [y](https://example.com)');
assert.ok(!h.includes('<script>') && !h.includes('href="javascript')); assert.ok(h.includes('href="https://example.com"')); ok('markdown sicuro');

// CSV: niente formule eseguite da Excel, numeri con la virgola, campi con ; tra virgolette
const righe = QB.csv([['nota', 'pnl'], ['=HYPERLINK("http://x")', -8.6], ['+1', 2], ['@SOMMA(A1)', null], ['a;b', 1.5]]).split('\r\n');
assert.equal(righe[0], '﻿nota;pnl');
assert.equal(righe[1], '"\'=HYPERLINK(""http://x"")";-8,6'); assert.equal(righe[2], "'+1;2"); assert.equal(righe[3], "'@SOMMA(A1);"); assert.equal(righe[4], '"a;b";1,5');
ok('CSV senza formule eseguibili');

// Excel
const bytes = QB.xlsx([{ name: 'Trade', rows: [['data', 'R'], ['2026-12-06', 1.5], ['<&>"', -1]] }, { name: 'Giornate', rows: [['a']] }]);
assert.equal(bytes[0], 0x50); assert.equal(bytes[1], 0x4b); ok('xlsx generato (' + bytes.length + ' byte)');
if (process.env.XLSX_OUT) writeFileSync(process.env.XLSX_OUT, bytes);
console.log(`\n${n} controlli superati`);
