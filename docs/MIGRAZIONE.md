# Migrazione a un altro account GitHub

Come spostare il quaderno dall'account attuale (`ChartTowerCorpProd`) a un nuovo account personale, indicato qui come `<nuovo-account>`, senza perdere dati e senza mai esporre token, PIN o codice di recupero.

Regola di base: **token, PIN e codice di recupero non si scrivono mai in chat, in issue, in pull request o in questo repository.** Nemmeno all'assistente.

---

## Cosa cambia e cosa no

| Elemento | Dopo la migrazione |
|---|---|
| Dati cifrati (`quaderno-dati`) | Uguali: stessi file, stessa chiave dati, stesso codice di recupero |
| Codice di recupero | Lo stesso (serve per ricollegare i dispositivi) |
| Indirizzo dell'app | Cambia: `https://<nuovo-account>.github.io/quaderno/` |
| Copia locale su PC e telefono | Va rifatta: un indirizzo nuovo per il browser è un sito nuovo |
| PIN e impronta | Si impostano di nuovo su ogni dispositivo |
| Token | Nuovi, creati dal nuovo account; quelli vecchi si cancellano |
| EA MT5 | Cambiano `GitHubProprietario` e `GitHubToken` |

Se vuoi anche **una chiave dati nuova** (per esempio perché temi che il codice di recupero sia stato visto), non basta la migrazione: segui *Codice compromesso* in [SICUREZZA.md](SICUREZZA.md), creando la nuova cassaforte direttamente nel nuovo account.

## 0. Prima di iniziare

- Su ogni dispositivo: stato **Sincronizzato** (nessuna modifica in coda).
- Copia di sicurezza aggiornata di `quaderno-dati` con GitHub Desktop (**Fetch origin** → **Pull**): contiene solo file cifrati e tutto lo storico.
- Codice di recupero a portata di mano (carta o gestore password). Prova a usarlo prima su un dispositivo: **Bloccato → Ho perso PIN e impronta**.
- Niente backup in chiaro in giro. Se ne fai uno (**Note → Backup completo**), tienilo su un disco cifrato e cancellalo alla fine.
- Scegli un momento senza trade aperti: MT5 resterà scollegato per qualche minuto.

## 1. Il nuovo account

1. Crea l'account `<nuovo-account>` su GitHub.
2. *Settings → Password and authentication*: **due fattori** con app di autenticazione e una **passkey**. Conserva i codici di recupero di GitHub separati da quello del quaderno.
3. *Settings → Developer settings → Personal access tokens → Tokens (classic)*: nessuno.

## 2. Trasferisci i due repository

Dall'account attuale, per `quaderno-dati` e poi per `quaderno`: *Settings → General → Danger Zone → Transfer ownership* → `<nuovo-account>`. Accetta il trasferimento dal nuovo account (arriva un'email).

- Il repository dei dati deve restare **privato**: controllalo subito dopo.
- I token vecchi smettono di funzionare sui repository trasferiti: è normale.
- GitHub reindirizza i vecchi indirizzi dei repository, ma **non** il vecchio sito Pages.

## 3. Ricontrolla le protezioni di `quaderno`

Ruleset, Actions, Pages e ambiente sono impostazioni del repository e di norma restano. Verificale comunque (come nella guida, punto 4):

- *Rules → Rulesets*: **main protetto** attivo (niente cancellazione né force push, PR obbligatoria, **Controlli** obbligatorio, nessuna eccezione).
- *Actions → General*: solo azioni di GitHub fissate allo SHA, permessi in sola lettura, approvazione per i collaboratori esterni.
- *Pages*: sorgente **GitHub Actions**. *Environments → github-pages*: solo `main`.
- *Code security*: segnalazione privata, avvisi Dependabot, secret scanning e push protection attivi.
- In `quaderno-dati`: privato, Actions disattivate, Wiki/Issues/Projects/Discussions spenti.
- Nessun altro repository del nuovo account pubblica su Pages (vedi *Limiti noti*, punto 2, in [SICUREZZA.md](SICUREZZA.md)).

## 4. Aggiorna il programma con una pull request

Una PR su `quaderno` che sostituisce l'account vecchio con quello nuovo, senza toccare altro:

- `app/app.js`: proprietario proposto nella schermata *Collega la cassaforte*.
- `ea/QuadernoExport.mq5`: valore predefinito di `GitHubProprietario`.
- `README.md`, `docs/GUIDA.md`, `docs/SICUREZZA.md`: indirizzo dell'app e nome dell'account.
- `tests/static.test.mjs`: dominio Pages atteso nei documenti.
- Versione e `CHANGELOG.md` come per ogni modifica dell'app.

Quando i **Controlli** sono verdi: **Squash and merge**, poi **Pubblica l'app**. Verifica che il nuovo indirizzo risponda.

## 5. Nuovi token

Dal nuovo account, come nella guida al punto 7: `quaderno-pc`, `quaderno-telefono`, `quaderno-mt5`, con *Resource owner* `<nuovo-account>`, solo `quaderno-dati`, *Contents: Read and write*, 90 giorni. Annota le scadenze nell'app (**Note → Scadenze dei token**) appena hai ricollegato il primo dispositivo.

## 6. Ricollega i dispositivi

Su ogni dispositivo:

1. Apri il **nuovo** indirizzo dell'app.
2. **Collega la cassaforte**: account `<nuovo-account>`, repository `quaderno-dati`, ramo `main`, il nuovo token del dispositivo.
3. **Cassaforte trovata**: inserisci il codice di recupero.
4. Imposta impronta o Face ID e PIN, poi installa l'app dal nuovo indirizzo.
5. Controlla che ci sia tutto (trade, diario, conti, note).
6. Solo dopo: apri il **vecchio** indirizzo → **Note → Cassaforte e collegamento → Cancella i dati da questo dispositivo**, e disinstalla la vecchia app.

## 7. MetaTrader 5

Su ogni terminale, negli Input dell'EA: `GitHubProprietario` = `<nuovo-account>` e `GitHubToken` = il nuovo token `quaderno-mt5`. Lascia invariati `ContoQuaderno` e `DaData`. Nella scheda **Esperti** controlla che non compaiano errori.

## 8. Pulizia finale

- Cancella i token vecchi dall'account `ChartTowerCorpProd`.
- *Settings → Applications* dell'account vecchio: revoca le app che non servono più.
- Aggiorna la copia di GitHub Desktop sul nuovo indirizzo di `quaderno-dati` (o clonalo di nuovo).
- Cancella eventuali backup in chiaro usati durante la migrazione.
- Aggiorna segnalibri e appunti con il nuovo indirizzo dell'app.

## Se qualcosa va storto

| Situazione | Cosa fare |
|---|---|
| Il nuovo indirizzo non risponde | Controlla *Pages* e l'esito di **Pubblica l'app** nel nuovo repository. I dati non sono toccati. |
| *Repository non trovato* al collegamento | Il token non è del nuovo account o non include `quaderno-dati`. Creane uno nuovo. |
| Il codice di recupero non viene accettato | Controlla di essere sul repository giusto. Il codice non cambia con il trasferimento. Non creare una nuova cassaforte: chiedi prima aiuto. |
| Mancano dati recenti | Un dispositivo non aveva sincronizzato prima del trasferimento. Aprilo sul **vecchio** indirizzo (i dati locali sono ancora lì), fai **Note → Backup completo**, poi sul nuovo indirizzo **Note → Importa un backup**. Cancella subito il file di backup, anche dal cestino. |
