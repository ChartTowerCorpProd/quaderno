/* Quaderno di bordo · funzioni di base, senza interfaccia.
   Usate dall'app (app.js) e dai test automatici (tests/core.test.mjs).
   Crittografia: solo primitive standard della Web Crypto API del browser
   (AES-256-GCM, PBKDF2-HMAC-SHA-256, HKDF-SHA-256). Nessun algoritmo fatto in casa. */
(function (root) {
  'use strict';
  const crypto = root.crypto || globalThis.crypto;
  const SUB = crypto.subtle;
  const te = new TextEncoder(), td = new TextDecoder();
  const utf8 = s => te.encode(String(s));
  const unutf8 = u => td.decode(u);
  const rnd = n => crypto.getRandomValues(new Uint8Array(n));
  const toB64 = u => { u = u instanceof Uint8Array ? u : new Uint8Array(u); let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return btoa(s); };
  const fromB64 = s => { const b = atob(String(s || '').replace(/\s/g, '')); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };

  /* ---------- cifratura ---------- */
  const ITER = 600000;                         // PBKDF2-HMAC-SHA-256, raccomandazione OWASP
  const newDataKey = () => rnd(32);            // chiave dati: 256 bit casuali
  const aesKey = raw => SUB.importKey('raw', raw, { name: 'AES-GCM' }, false, ['encrypt', 'decrypt']);
  async function seal(raw, bytes, aad) {       // AES-256-GCM, IV casuale da 96 bit, tag da 128 bit, AAD = contesto (es. percorso del file)
    const iv = rnd(12);
    const ct = await SUB.encrypt({ name: 'AES-GCM', iv, additionalData: utf8(aad || ''), tagLength: 128 }, await aesKey(raw), bytes);
    return { v: 1, alg: 'AES-256-GCM', iv: toB64(iv), ct: toB64(new Uint8Array(ct)) };
  }
  async function open(raw, box, aad) {
    if (!box || box.v !== 1 || box.alg !== 'AES-256-GCM') throw new Error('formato cifrato sconosciuto');
    const pt = await SUB.decrypt({ name: 'AES-GCM', iv: fromB64(box.iv), additionalData: utf8(aad || ''), tagLength: 128 }, await aesKey(raw), fromB64(box.ct));
    return new Uint8Array(pt);
  }
  const sealText = async (raw, text, aad) => seal(raw, utf8(text), aad);
  const openText = async (raw, box, aad) => unutf8(await open(raw, box, aad));
  async function passKey(secret, salt, iter) {
    const base = await SUB.importKey('raw', utf8(String(secret).normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await SUB.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter || ITER }, base, 256));
  }
  async function prfKey(prfBytes, salt) {      // dall'uscita PRF della passkey (impronta / Face ID) a una chiave da 256 bit
    const base = await SUB.importKey('raw', prfBytes, 'HKDF', false, ['deriveBits']);
    return new Uint8Array(await SUB.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info: utf8('quaderno-di-bordo/sblocco-dispositivo/v1') }, base, 256));
  }
  async function wrapWithSecret(dek, secret, label) {
    const salt = rnd(16);
    const box = await seal(await passKey(secret, salt, ITER), dek, label);
    return Object.assign({ kdf: 'PBKDF2-SHA256', iter: ITER, salt: toB64(salt) }, box);
  }
  const unwrapWithSecret = async (w, secret, label) => open(await passKey(secret, fromB64(w.salt), w.iter || ITER), w, label);

  /* prova di chiave.json: dimostra che chi ha scritto il file conosceva la chiave dati.
     È legata a tutto il contenuto di "recupero" (AAD), quindi non si può copiare accanto a un recupero diverso. */
  const proofAad = rec => 'chiave.json#prova:' + JSON.stringify(['kdf', 'iter', 'salt', 'v', 'alg', 'iv', 'ct'].map(k => (rec && rec[k]) ?? null));
  const keyProof = (dek, rec) => sealText(dek, 'chiave-ok', proofAad(rec));
  async function checkKeyProof(dek, kf) {
    if (!kf || !kf.recupero || !kf.prova) return false;
    try { return await openText(dek, kf.prova, proofAad(kf.recupero)) === 'chiave-ok'; } catch (e) { return false; }
  }

  /* codice di recupero: 25 simboli da 5 bit = 125 bit casuali, senza caratteri ambigui */
  const B32 = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  function recoveryCode() { const r = rnd(25); let s = ''; for (let i = 0; i < 25; i++) { s += B32[r[i] & 31]; if (i % 5 === 4 && i < 24) s += '-'; } return s; }
  const normCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/(.{5})(?=.)/g, '$1-');

  /* ---------- dati letti da file o dal repository: mai chiavi che tocchino i prototipi ---------- */
  const safeKey = k => k !== '__proto__' && k !== 'constructor' && k !== 'prototype';
  const parseJSON = t => JSON.parse(t, (k, v) => safeKey(k) ? v : undefined);

  /* ---------- unione a tre vie (base, locale, remoto) ---------- */
  const deq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const clone = o => o === undefined ? undefined : JSON.parse(JSON.stringify(o));
  function merge3(b, l, r) {
    if (deq(l, b)) return clone(r);
    if (deq(r, b) || deq(l, r)) return l;
    if (l && r && typeof l === 'object' && typeof r === 'object' && !Array.isArray(l) && !Array.isArray(r)) {
      const o = {}, bb = b && typeof b === 'object' && !Array.isArray(b) ? b : {};
      for (const k of new Set([...Object.keys(l), ...Object.keys(r)])) { if (!safeKey(k)) continue; const v = merge3(bb[k], l[k], r[k]); if (v !== undefined) o[k] = v; }
      return o;
    }
    return l;
  }

  /* ---------- percorsi dei file nel repository dei dati ---------- */
  const FILE = Object.freeze({ cfg: 'dati/config.enc', snaps: 'dati/conti.enc', book: 'dati/libro.enc', coach: 'dati/mentore.enc', note: 'dati/note.enc' });
  const dayFile = d => 'dati/giorni-' + String(d).slice(0, 7) + '.enc';      // un file per mese di giornate
  const tradeFile = d => 'dati/trade-' + String(d).slice(0, 7) + '.enc';     // un file per mese di trade (data del trade)
  function kindOf(p) {
    for (const k of Object.keys(FILE)) if (FILE[k] === p) return k;
    if (/^dati\/giorni-\d{4}-\d{2}\.enc$/.test(p)) return 'days';
    if (/^dati\/trade-\d{4}-\d{2}\.enc$/.test(p)) return 'trades';
    if (/^mt5\/[\w.-]+\.csv$/i.test(p)) return 'mt5';
    return null;
  }

  /* ---------- abbinamento dei trade: stesso strumento su broker diversi, ora più vicina ---------- */
  const normSym = s => String(s || '').split(/[.\-_ ]/)[0].replace(/^([A-Z0-9]{3,})[a-z]+$/, '$1').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const hmMin = h => { const m = String(h || '').match(/^(\d{1,2})[:.](\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
  function closest(cands, h, maxMin) {         // il candidato con l'ora più vicina a h, entro maxMin minuti (senza ore: il primo)
    const a = hmMin(h); let best = null, bd = Infinity;
    for (const c of cands) { const b = hmMin(c.h), d = a == null || b == null ? maxMin : Math.abs(a - b); if (d <= maxMin && d < bd) { best = c; bd = d; } }
    return best;
  }

  /* ---------- testo sicuro e markdown essenziale (tutto escapato prima) ---------- */
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  function md(src) {
    const lines = String(src || '').replace(/\r/g, '').split('\n');
    const inl = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<span class="mono">$1</span>')
      .replace(/\[([^\]]+)\]\((https:\/\/[^)\s"]+|#[\w-]+)\)/g, (m, a, u) => `<a href="${u}"${u[0] === '#' ? '' : ' target="_blank" rel="noopener noreferrer"'}>${a}</a>`);
    let h = '', i = 0;
    while (i < lines.length) {
      const l = lines[i]; let m;
      if (!l.trim()) { i++; continue; }
      if ((m = l.match(/^(#{1,3})\s+(.*)$/))) { h += m[1].length === 1 ? `<h2 class="sec">${inl(m[2])}</h2>` : `<h3>${inl(m[2])}</h3>`; i++; continue; }
      if (/^\|/.test(l)) {
        const rows = []; while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
        const cells = r => r.replace(/^\||\|$/g, '').split('|').map(x => x.trim());
        const body = rows.slice(1).filter(r => !/^\|[\s:|-]+\|?$/.test(r));
        h += `<div class="scroll"><table><thead><tr>${cells(rows[0]).map(x => `<th>${inl(x)}</th>`).join('')}</tr></thead><tbody>${body.map(r => `<tr>${cells(r).map(x => `<td>${inl(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        continue;
      }
      if (/^\s*[-*]\s+/.test(l)) { h += '<ul>'; while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) h += `<li>${inl(lines[i++].replace(/^\s*[-*]\s+/, ''))}</li>`; h += '</ul>'; continue; }
      if (/^\s*\d+[.)]\s+/.test(l)) { h += '<ol>'; while (i < lines.length && /^\s*\d+[.)]\s+/.test(lines[i])) h += `<li>${inl(lines[i++].replace(/^\s*\d+[.)]\s+/, ''))}</li>`; h += '</ol>'; continue; }
      if (/^>\s?/.test(l)) { h += `<p class="lead">${inl(l.replace(/^>\s?/, ''))}</p>`; i++; continue; }
      const p = []; while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|\||\s*[-*]\s+|\s*\d+[.)]\s+|>)/.test(lines[i])) p.push(lines[i++]);
      h += `<p>${inl(p.join(' '))}</p>`;
    }
    return h;
  }

  /* ---------- CSV per Excel in italiano (separatore ;, virgola decimale) ---------- */
  function csvCell(v) {
    if (v == null) return '';
    let s = typeof v === 'number' ? String(v).replace('.', ',') : String(v);
    if (typeof v !== 'number' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;   // testo che Excel leggerebbe come formula
    return /[;"\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  const csv = rows => '﻿' + rows.map(r => r.map(csvCell).join(';')).join('\r\n') + '\r\n';

  /* ---------- Excel (.xlsx) senza librerie esterne ---------- */
  const CRCT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRCT[(c ^ u[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {                        // archivio ZIP senza compressione (metodo "store")
    const parts = [], central = []; let off = 0;
    for (const f of files) {
      const nm = utf8(f.name), d = f.data, crc = crc32(d);
      const lh = new DataView(new ArrayBuffer(30));
      lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
      lh.setUint16(10, 0, true); lh.setUint16(12, 0x21, true); lh.setUint32(14, crc, true); lh.setUint32(18, d.length, true);
      lh.setUint32(22, d.length, true); lh.setUint16(26, nm.length, true); lh.setUint16(28, 0, true);
      parts.push(new Uint8Array(lh.buffer), nm, d);
      const ch = new DataView(new ArrayBuffer(46));
      ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
      ch.setUint16(10, 0, true); ch.setUint16(12, 0, true); ch.setUint16(14, 0x21, true); ch.setUint32(16, crc, true);
      ch.setUint32(20, d.length, true); ch.setUint32(24, d.length, true); ch.setUint16(28, nm.length, true);
      ch.setUint32(42, off, true);
      central.push(new Uint8Array(ch.buffer), nm);
      off += 30 + nm.length + d.length;
    }
    const cs = central.reduce((s, a) => s + a.length, 0), e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
    const all = [...parts, ...central, new Uint8Array(e.buffer)], out = new Uint8Array(all.reduce((s, a) => s + a.length, 0));
    let p = 0; for (const a of all) { out.set(a, p); p += a.length; }
    return out;
  }
  const xe = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  const col = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; };
  function sheetXml(rows) {
    let x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>';
    rows.forEach((r, ri) => {
      x += `<row r="${ri + 1}">`;
      r.forEach((v, ci) => {
        if (v == null || v === '') return;
        const ref = col(ci) + (ri + 1);
        x += typeof v === 'number' && isFinite(v) ? `<c r="${ref}"><v>${v}</v></c>` : `<c r="${ref}" t="inlineStr"${ri === 0 ? ' s="1"' : ''}><is><t xml:space="preserve">${xe(v)}</t></is></c>`;
      });
      x += '</row>';
    });
    return x + '</sheetData></worksheet>';
  }
  function xlsx(sheets) {
    const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const names = sheets.map((s, i) => xe(String(s.name || '').replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || 'Foglio' + (i + 1)));
    const files = [
      ['[Content_Types].xml', H + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('') + '</Types>'],
      ['_rels/.rels', H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
      ['xl/workbook.xml', H + '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' + names.map((n, i) => `<sheet name="${n}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', H + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') + `<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', H + '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>']
    ].concat(sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s.rows || [])]));
    return zip(files.map(([name, d]) => ({ name, data: utf8(d) })));
  }

  root.QB = Object.freeze({ ITER, utf8, unutf8, rnd, toB64, fromB64, newDataKey, seal, open, sealText, openText, passKey, prfKey, wrapWithSecret, unwrapWithSecret, keyProof, checkKeyProof, recoveryCode, normCode, safeKey, parseJSON, deq, clone, merge3, FILE, dayFile, tradeFile, kindOf, normSym, closest, esc, md, csv, crc32, zip, xlsx });
})(typeof window !== 'undefined' ? window : globalThis);
