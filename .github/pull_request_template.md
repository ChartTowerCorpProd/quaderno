## Cosa cambia

<!-- In due righe, per chi usa l'app: cosa vedrai di diverso. -->

## Perché

## Controlli prima di unire

- [ ] I controlli automatici sono verdi
- [ ] Versione aggiornata in `app/app.js` (`VERSIONE`), `app/sw.js` (`CACHE`) e `CHANGELOG.md` (se cambia l'app)
- [ ] Nessun dato personale, token, codice o file di `quaderno-dati` nella PR
- [ ] Il formato dei dati cifrati resta leggibile dalle versioni precedenti (o la PR spiega la migrazione)
- [ ] Se cambia la sicurezza o la cifratura: aggiornato `docs/SICUREZZA.md`

## Dopo il merge

Actions → **Pubblica l'app** → *Run workflow* (ramo `main`). Sui dispositivi l'app si aggiorna alla prossima apertura con rete.
