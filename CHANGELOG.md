# Novità

Le versioni seguono il formato `maggiore.minore.correzione`. La versione in uso si vede nell'app in **Note → Cassaforte e collegamento**, in fondo.

## [1.0.1] - 2026-12-06

- Il browser non propone più di tradurre la pagina: la traduzione automatica (per esempio Google Traduttore in Chrome) invierebbe a un servizio esterno il testo visibile, compresi diario, trade e note.

## [1.0.0] - 2026-12-06

Prima versione pubblicata.

- Routine per gruppi di giorni con spunte e storico giornaliero.
- Checklist operative con spunte, storico e confronto dei risultati.
- Registro dei trade: ogni trade va contestualizzato (checklist usata, oppure "Fuori checklist" con motivo, più almeno due parole di contesto) prima di essere salvato; i trade importati da MT5 restano "da contestualizzare" finché non lo fai.
- Conti: fasi Axi Select con requisiti e giorni minimi, scala del conto personale, obiettivo di prelievo mensile.
- Diario, libro degli errori e dei punti di forza, analisi per origine del trade, pulsante "Copia per Claude".
- Importazione automatica da MetaTrader 5 tramite l'EA `ea/QuadernoExport.mq5` (ultimi 30 giorni), senza copie in chiaro sul PC per impostazione predefinita.
- Cassaforte: dati cifrati end-to-end (AES-256-GCM) nel repository privato, sblocco con impronta (passkey) o PIN, codice di recupero, blocco automatico.
- Nuovo codice di recupero creabile da un dispositivo sbloccato. `chiave.json` contiene una prova cifrata con la chiave dati e legata al codice avvolto: un token rubato da solo non può sostituirlo.
- Nessuna richiesta a servizi esterni: l'app usa i caratteri del sistema e parla solo con `api.github.com`.
- Funziona offline e si installa su PC, iPhone e Android.
- Esportazione Excel e backup completo.
