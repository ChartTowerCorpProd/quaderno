# Istruzioni per le modifiche a questo repository

Repository pubblico del programma "Quaderno di bordo". I dati del proprietario stanno in `ChartTowerCorpProd/quaderno-dati`, privato e cifrato: non chiederne l'accesso, non leggerlo, non scriverci.

## Regole

- Ogni modifica va in un ramo nuovo con una pull request verso `main`, compilata secondo `.github/pull_request_template.md`. Mai push diretti su `main`, mai lanciare la pubblicazione: la lancia il proprietario.
- Lingua: interfaccia, documenti e messaggi di commit in italiano.
- Nessun dato personale nel repository: niente routine, strategie, regole, cifre dei conti, nomi, token, codici di recupero, file `.enc`, `chiave.json` o CSV di MT5. Il default dell'app (`DEF` in `app/app.js`) resta generico.
- Nessuna dipendenza esterna: niente npm, CDN di script o servizi terzi. La CSP in `app/index.html` non va allargata senza motivarlo nella PR e in `docs/SICUREZZA.md`.
- Crittografia solo tramite WebCrypto e le funzioni di `app/core.js`. Il formato dei file cifrati deve restare leggibile dalle versioni precedenti; se cambia, la PR include la migrazione e un test.
- Nessuno script o gestore di eventi inline; il testo dell'utente passa sempre da `esc()` o `md()`.
- Se cambia l'app: aggiorna la versione in `app/app.js` (`VERSIONE`), `app/sw.js` (`CACHE`) e `CHANGELOG.md`.

## Prima di aprire la PR

```
node --check app/app.js && node --check app/core.js && node --check app/sw.js
node tests/core.test.mjs
node tests/static.test.mjs
```
