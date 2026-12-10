# Novità

Le versioni seguono il formato `maggiore.minore.correzione`. La versione in uso si vede nell'app in **Note → Cassaforte e collegamento**, in fondo.

## [1.3.0] - 2026-12-11

- **Contesto facoltativo**: niente più scritta "da contestualizzare" su ogni trade né campi obbligatori per salvare. Il contesto lo aggiungi tu, quando vuoi; il filtro **Senza contesto** del Registro mostra i trade a cui manca.
- **Stesso trade sull'altro conto**: in cima al modulo scegli il trade corrispondente dell'altro conto (stesso giorno, i più vicini come orario, anche con un simbolo dal nome diverso), lo colleghi e, se vuoi, ci copi come l'hai eseguito. Nel Registro i trade collegati mostrano **↔**.
- **Registro riordinato**: in cima il riepilogo (operazioni, risultato, win rate, R medio, miglior trade, scartati) e i filtri su una riga; sotto i trade del mese a tutta larghezza.
- **Checklist a sé**: la sezione *Opera* diventa *Checklist* e contiene solo le checklist. Semaforo, sue regole e regola della settimana sono nella pagina **Oggi**.
- **Totali in dollari**: con i due conti nella stessa valuta, "Tutti" somma il PnL netto (commissioni e swap inclusi) invece degli R; prima i trade senza stop contavano zero e il totale poteva risultare positivo anche in perdita. Win rate sul PnL; l'R medio indica su quanti trade con stop è calcolato. Vale anche per l'Analisi.
- Tolti il comando *Già contestualizzati?* e la relativa casella, non più necessari.

## [1.2.1] - 2026-12-10

- **Conto personale allineato a MT5**: il saldo è quello di MT5 (non l'equity) e anche la curva usa il saldo; sotto il saldo compare la data della lettura da MT5 e l'equity, se diversa.
- **Valuta automatica**: la valuta del conto personale si allinea a quella del conto MT5 abbinato (per Equiti: dollari).
- **Dati sul conto giusto**: se l'EA indica il conto (`ContoQuaderno`) e non hai scelto un abbinamento a mano, trade e saldi di quel conto MT5 finiti sull'altro conto vengono spostati da soli.

## [1.2.0] - 2026-12-10

- **Già contestualizzati**: in Registro, con il filtro *Da contestualizzare*, un comando segna in blocco i trade di un intervallo di date come già valutati; nel modulo c'è la stessa scelta per il singolo trade.
- **Stesso metodo su due conti**: contestualizzando un trade puoi copiare origine e contesto sul trade gemello dell'altro conto (stesso giorno, strumento e direzione); se non è ancora arrivato da MT5, viene completato da solo quando arriva.
- **Niente doppioni**: un trade registrato a mano (per esempio da Opera) e lo stesso trade arrivato da MT5 diventano uno solo, con i numeri di MT5 e il tuo contesto.
- **Spunte collegate**: scegliendo una checklist per un trade, le spunte fatte in Opera quel giorno vengono collegate e *Checklist completa* si calcola da sola.
- **Ora del broker**: in Conti → MetaTrader 5 le ore da aggiungere all'ora del server, per ciascun conto.

## [1.1.0] - 2026-12-07

- **Registro**: un trade salvato si vede sempre. Il nuovo trade propone il conto del filtro attivo; se un filtro nascondesse il trade appena salvato, i filtri si tolgono e il trade viene evidenziato. Un avviso mostra i filtri attivi con **Mostra tutto**.
- **Registro**: la bozza del trade che stai scrivendo resta (cifrata) anche se l'app si blocca; dopo lo sblocco la ritrovi. Il salvataggio scrive subito la copia locale e sincronizza prima.
- **Pagina Oggi su misura**: scegli quali schede vedere e in che ordine (*Personalizza questa pagina*). Nuove schede: risultati di oggi e della settimana, ultimi trade, scadenze dei token.
- **Scadenze dei token**: annoti la scadenza dei token PC, telefono e MT5; da 7 giorni prima un avviso compare in cima a ogni pagina. Finché non c'è nessuna data, la pagina Oggi invita a inserirle.
- **Conto personale in dollari o euro**: valuta scelta in Conti → La tua scaletta (per esempio dollari per un conto Equiti).
- **MetaTrader 5 con due conti**: nuovo EA 2.20 con `ContoQuaderno` (`axi` o `pers`) e `DaData` (invia solo i trade chiusi da quella data). Nell'app: data da cui contare i trade MT5, pulsante per spostare nel Cestino trade e saldi MT5 precedenti, abbinamento dei conti che sposta anche i saldi.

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
