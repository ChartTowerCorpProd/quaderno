# Guida

Questa guida parte da zero: due repository vuoti nel tuo account GitHub `ChartTowerCorpProd` (piano Free) e nessun dispositivo collegato. La prima configurazione richiede circa 45 minuti e si fa una volta sola.

Regola di base: **token, PIN e codice di recupero non si scrivono mai in chat, in issue o in pull request**, nemmeno all'assistente di VS Code o a Claude.

---

## 1. Crea i due repository

Se lavori con l'assistente di VS Code, questi passi li fa lui con `gh`, mostrandoti ogni comando e aspettando la tua conferma. A mano, invece: in GitHub, menu **+** → **New repository**, con *Owner* **ChartTowerCorpProd**.

| Nome | Visibilità | Opzioni |
|---|---|---|
| `quaderno` | **Public** | vuoto: il primo commit lo fai da VS Code |
| `quaderno-dati` | **Private** | spunta *Add a README file* |

Poi, in `quaderno-dati` → **Settings**:

- **General → Features**: togli Wikis, Issues, Projects e Discussions (non servono).
- **Actions → General → Actions permissions**: *Disable actions*. In questo repository non deve girare nessun programma.

## 2. Primo caricamento da VS Code

- Su `main` va un primo commit con il solo `README.md`.
- Tutto il resto va su un ramo `prima-versione`, con una **pull request** verso `main`.
- L'assistente di VS Code lavora solo su `quaderno`. Non apre, non legge e non scrive `quaderno-dati`, e non vede mai `dati-iniziali.json`, token o codici.

## 3. Unisci la prima pull request

1. Apri `quaderno` → **Pull requests** → *Prima versione*.
2. Aspetta che il controllo **Controlli** diventi verde (circa un minuto).
3. Leggi il riepilogo della revisione nella PR → **Squash and merge** → **Confirm**.

## 4. Proteggi `quaderno`

Tutto in `quaderno` → **Settings**.

**General**
- *Pull Requests*: lascia solo **Allow squash merging** e attiva **Automatically delete head branches**.

**Rules → Rulesets → New ruleset → New branch ruleset**
- Nome: `main protetto` · Enforcement status: **Active**.
- Target branches: **Add target → Include default branch**.
- Spunta:
  - **Restrict deletions**
  - **Require a pull request before merging**, con *Required approvals* = **0**. GitHub non lascia approvare una PR aperta con il proprio account, quindi la tua approvazione è il pulsante *Merge*.
  - **Require status checks to pass** → *Add checks* → **Controlli**.
  - **Block force pushes**
- Bypass list: vuota. → **Create**.

**Actions → General**
- *Actions permissions*: **Allow ChartTowerCorpProd, and select non-ChartTowerCorpProd, actions and reusable workflows** → spunta solo **Allow actions created by GitHub**.
- *Fork pull request workflows from outside collaborators*: **Require approval for all outside collaborators**.
- *Workflow permissions*: **Read repository contents and packages permissions**; togli *Allow GitHub Actions to create and approve pull requests*.

**Pages**
- *Build and deployment → Source*: **GitHub Actions**.

**Environments → github-pages**
- *Deployment branches and tags*: **Selected branches and tags** → solo `main`.

**Code security** (gratuiti sui repository pubblici)
- **Private vulnerability reporting**: Enable.
- **Dependabot alerts**: Enable.
- **Secret scanning** e **Push protection**: Enable.

## 5. Pubblica l'app

`quaderno` → **Actions** → **Pubblica l'app** → **Run workflow** (ramo `main`) → **Run workflow**.

Dopo un paio di minuti l'app è online su **https://charttowercorpprod.github.io/quaderno/**

Nel riepilogo dell'esecuzione trovi l'impronta SHA-256 di ogni file pubblicato.

Se hai la riga di comando di GitHub (`gh`), lo stesso comando è:

```
gh workflow run deploy.yml --repo ChartTowerCorpProd/quaderno --ref main
gh run watch --repo ChartTowerCorpProd/quaderno
```

## 6. Account: due fattori e token

`ChartTowerCorpProd` è un account personale. L'approvazione dei token e il blocco dei token *classic* esistono solo nelle organizzazioni: qui li sostituiscono queste regole.

**Il tuo account → Settings → Password and authentication**
- Attiva l'**autenticazione a due fattori** con un'app di autenticazione e aggiungi una **passkey** (impronta o Face ID).
- Tieni i codici di recupero di GitHub in un posto sicuro, separati dal codice di recupero del quaderno.

**Il tuo account → Settings → Developer settings → Personal access tokens**
- *Tokens (classic)*: l'elenco deve restare **vuoto**. Un token classic vede tutti i tuoi repository: non crearne.
- *Fine-grained tokens*: solo quelli del punto 7, uno per dispositivo.

**Il tuo account → Settings → Applications**
- *Authorized OAuth Apps* e *Authorized GitHub Apps*: revoca quelle che non usi. VS Code e la riga di comando `gh` vedono tutti i tuoi repository, `quaderno-dati` compreso (che contiene solo file cifrati).

## 7. Crea un token per ogni dispositivo

Il tuo account → **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**:

| Campo | Valore |
|---|---|
| Token name | `quaderno-pc`, poi `quaderno-telefono`, poi `quaderno-mt5` |
| Resource owner | **ChartTowerCorpProd** (il tuo account) |
| Expiration | 90 giorni (GitHub ti avvisa per email prima della scadenza) |
| Repository access | **Only select repositories** → `quaderno-dati` |
| Permissions → Repository | **Contents: Read and write**. Nient'altro (*Metadata: Read* si aggiunge da solo) |

Il token è attivo subito: su un account personale non serve approvarlo.

Un token per dispositivo, così se perdi il telefono revochi solo quello.

Ogni token va copiato direttamente nel campo dell'app o dell'EA, mai in un file o in chat.

Annota la data di scadenza di ogni token nell'app: **Note → Scadenze dei token** (oppure la stessa scheda nella pagina **Oggi**). Il browser non può leggerla da GitHub, quindi la scrivi tu; da 7 giorni prima della scadenza l'app mostra un avviso in cima a ogni pagina.

## 8. Primo avvio sul PC

Usa Chrome o Edge aggiornati.

1. Apri https://charttowercorpprod.github.io/quaderno/
2. **Collega la cassaforte**: proprietario `ChartTowerCorpProd`, repository `quaderno-dati`, ramo `main`, token `quaderno-pc`.
3. **Crea la cassaforte**: l'app mostra il **codice di recupero** (5 gruppi da 5 caratteri).
   - Scrivilo su carta **e** salvalo nel gestore password. Puoi anche scaricare il kit di recupero.
   - Se usi **Copia**, incollalo subito nel gestore password e poi svuota gli appunti: su Windows **Win+V → Cancella tutto**. In *Impostazioni → Sistema → Appunti* tieni spente la cronologia e la sincronizzazione tra dispositivi.
   - Il kit scaricato è un file in chiaro: dopo averlo stampato o salvato nel gestore password, cancellalo anche dal cestino.
   - Senza questo codice, se perdi tutti i dispositivi, i dati non si recuperano. Nessuno può farlo al posto tuo, nemmeno Claude o GitHub.
4. **Dati iniziali**: se hai preparato un file `dati-iniziali.json` (fuori da questo repository), importalo adesso. Contiene routine, checklist, regole, conti di partenza e note. Viene cifrato e salvato nel repository privato.
5. **Sblocco di questo dispositivo**: attiva **impronta / Windows Hello** e imposta anche un **PIN** di almeno 8 caratteri. È meglio una frase breve che un numero.
6. **Installa l'app**: icona *Installa* nella barra degli indirizzi.
7. Cancella `dati-iniziali.json` da Download e dal cestino: il contenuto ora è nella cassaforte cifrata.

## 9. Telefono

**iPhone (Safari)**: apri l'indirizzo → **Condividi** → **Aggiungi alla schermata Home** → apri l'app **dall'icona**.

**Android (Chrome)**: apri l'indirizzo → menu **⋮** → **Installa app**.

Poi, nell'app:

1. **Collega la cassaforte** con il token `quaderno-telefono`.
2. **Cassaforte trovata**: inserisci il codice di recupero.
3. Attiva **Face ID / impronta** e un **PIN**.

Se il telefono non supporta lo sblocco con impronta per la cifratura, l'app te lo dice: in quel caso usa il PIN.

**Il PIN è di ogni dispositivo.** Il PIN creato sul PC resta sul PC: sul telefono lo imposti di nuovo al passo 3. Puoi usare lo stesso PIN o uno diverso: la sicurezza è la stessa, perché tutti i dispositivi aprono la stessa chiave dati. Conta che sia lungo (una frase di 3-4 parole). Il codice di recupero invece è uno solo e serve per collegare ogni nuovo dispositivo.

## 10. MetaTrader 5 (due conti, due terminali)

Il quaderno ha due conti: **Axi Select** (in dollari, con fasi e requisiti) e **Personale** (con la sua scaletta; la valuta si sceglie in **Conti → La tua scaletta → Valuta del conto**, per esempio dollari per un conto Equiti). Ogni terminale MT5 ha il suo EA; tutti e due usano lo stesso token `quaderno-mt5`, perché stanno sullo stesso PC.

**Prima, nell'app** (una volta sola):
1. **Conti → MetaTrader 5 → Conta i trade MT5 chiusi dal**: scegli il giorno da cui contare (per esempio oggi). I trade chiusi prima non vengono importati, e analisi e metriche partono da lì.
2. Se hai già importato trade o saldi MT5 precedenti, premi **Sposta nel Cestino trade e saldi MT5 precedenti al …** (due tocchi). Restano ripristinabili da **Note → Cestino**.
3. Se il conto personale non è in euro: **Conti → La tua scaletta → Valuta del conto**.

**Poi, in ognuno dei due terminali** (Axi ed Equiti):
1. **Strumenti → Opzioni → Expert Advisors** → spunta *Consenti WebRequest per gli URL elencati* → aggiungi `https://api.github.com` → **OK**.
2. **File → Apri cartella dati → MQL5 → Experts**: copia `ea/QuadernoExport.mq5` (dalla cartella del progetto).
3. Aprilo in MetaEditor (doppio clic) e premi **Compila** (F7): in basso deve comparire *0 errors*.
4. In MT5, nel **Navigatore** → clic destro su *Expert Advisors* → **Aggiorna** → trascina **QuadernoExport** su un grafico qualsiasi (uno solo per terminale).
5. Nella scheda *Input*:

| Input | Terminale Axi | Terminale Equiti |
|---|---|---|
| `GitHubProprietario` | `ChartTowerCorpProd` | `ChartTowerCorpProd` |
| `GitHubRepo` | `quaderno-dati` | `quaderno-dati` |
| `GitHubToken` | token `quaderno-mt5` | lo stesso token `quaderno-mt5` |
| `ContoQuaderno` | `axi` | `pers` |
| `DaData` | il giorno scelto nell'app (es. oggi, ore 00:00) | lo stesso giorno |
| `GiorniStorico` | `30` | `30` |
| `CopiaLocale` | `false` | `false` |

6. **OK**. Nella scheda **Esperti** (in basso, *Casella strumenti*) compare una riga *QuadernoExport: conto … -> axi* (o *pers*). Se compare un avviso su WebRequest, ripeti il passo 1.

L'EA non apre, non modifica e non chiude trade.

**Grafico dedicato.** Se sul terminale gira già un altro EA, apri un grafico nuovo (*File → Nuovo grafico*, simbolo qualsiasi) e metti QuadernoExport lì: ogni grafico ha il suo EA e i due non si disturbano. QuadernoExport legge lo storico di tutto il conto, compresi i trade aperti dall'altro EA o a mano.

**Credenziali del broker: non servono.** L'EA legge lo storico dal terminale già collegato al conto; l'unica credenziale è il token GitHub negli Input. Su un VPS vale lo stesso: il terminale lì è collegato al conto come sul PC, l'EA ha gli stessi Input e anche lì va consentito WebRequest verso `https://api.github.com`.

Funziona così:
- Quando chiudi un trade, e ogni ora per l'equity, l'EA invia i trade chiusi dalla data `DaData` (al massimo gli ultimi `GiorniStorico` giorni) in `quaderno-dati/mt5/<numero conto>.csv`.
- L'app li importa al primo collegamento, li cifra e li mette nel **Registro**, sul conto indicato da `ContoQuaderno`; il saldo e l'equity del giorno vanno nel conto giusto.
- Funziona solo con MT5 aperto (PC acceso).
- Puoi sempre correggere l'abbinamento in **Conti → MetaTrader 5 → Abbinamento dei conti**: cambia anche i trade e i saldi già importati.

**Se non arriva niente.** Dalla versione 2.21 l'EA scrive il suo stato in alto a sinistra sul grafico (e nella scheda **Esperti** quando cambia). Prima di tutto controlla che in alto a destra del grafico ci sia l'icona dell'EA e non una croce: se c'è la croce, clic destro → **Expert Advisors → Proprietà → Comuni** e controlla che l'EA sia abilitato.

| Messaggio sul grafico | Cosa fare |
|---|---|
| *Ultimo invio riuscito: …* | Funziona. Nell'app premi **Sincronizza ora**: il saldo compare in **Conti**, i trade chiusi dalla data scelta in **Registro → Da contestualizzare**. |
| *WebRequest bloccato (errore 4014)* | **Strumenti → Opzioni → Expert Advisors**: spunta *Consenti WebRequest per gli URL elencati* e aggiungi esattamente `https://api.github.com`. Poi togli e rimetti l'EA sul grafico. |
| *Token rifiutato da GitHub (HTTP 401)* | Token sbagliato, incompleto o scaduto: ricopialo (senza spazi) o creane uno nuovo `quaderno-mt5`. |
| *Token rifiutato da GitHub (HTTP 403)* o *GitHub risponde 404* | Il token non ha accesso a `quaderno-dati` o non ha **Contents: Read and write**; oppure `GitHubProprietario`/`GitHubRepo` sono scritti male (`ChartTowerCorpProd`, `quaderno-dati`). |
| *Manca GitHubProprietario o GitHubToken* | Compila gli Input dell'EA. |
| Nessun messaggio | L'EA non è in esecuzione o è la versione vecchia: ricopia `QuadernoExport.mq5`, ricompila (F7) e rimettilo sul grafico. |

Un invio riuscito si vede anche su GitHub: in `quaderno-dati` → *Commits* compare *MT5: storico e equity …* e nasce la cartella `mt5/`.

---

## Uso quotidiano

**Le sezioni**
- **Oggi**: routine, semaforo (con le sue regole), regola della settimana, risultati, conti: le schede le scegli tu.
- **Checklist**: solo le checklist: spunte del giorno, *Registra trade* o *Setup scartato*, storico, modifica.
- **Registro**: in cima il riepilogo (operazioni, risultato, win rate, R medio, miglior trade, scartati) e i filtri; sotto i trade del mese. Con i due conti nella stessa valuta, *Tutti* somma i dollari (PnL netto); l'R si calcola solo sui trade con stop loss.
- **Analisi**, **Conti** (Axi, Personale, MetaTrader 5, scadenze), **Diario**, **Note**.

**Il percorso di un trade con MT5**
1. Prima di entrare, se vuoi, spunta la checklist in **Checklist**. Non serve registrare il trade a mano: arriverà da MT5.
2. L'EA invia il trade quando è **chiuso del tutto** (le chiusure parziali aspettano l'ultima parte). Dopo la sincronizzazione lo trovi nel **Registro**, già con numeri, PnL, esito e R.
3. **Contestualizzarlo è una tua scelta**, anche giorni dopo: tocca il trade e scrivi come l'hai eseguito (origine, contesto, emozione, errori, pregi). Niente è obbligatorio. Con una checklist, le spunte fatte quel giorno si collegano da sole; se inserisci *Rischio*, l'R diventa PnL ÷ rischio.
4. **Stesso trade sull'altro conto**: in cima al modulo scegli il trade corrispondente (sono proposti quelli dello stesso giorno, i più vicini come orario, anche se il simbolo ha un nome diverso) e spunta **Stesso metodo** per copiarci come l'hai eseguito. I due trade restano collegati: nel Registro lo vedi con **↔**. Se l'altro non è ancora arrivato da MT5, spunta la casella e verrà completato quando arriva.
5. **Salva**. Le tue modifiche non vengono mai sovrascritte da MT5, e un trade nel Cestino non torna.
- Se invece hai registrato il trade a mano (per esempio da Checklist → *Registra trade*), quando arriva da MT5 i due diventano uno: numeri di MT5, origine e contesto tuoi.
- Il filtro **Senza contesto** del Registro mostra i trade a cui non hai ancora aggiunto come li hai eseguiti.
- Gli orari arrivano nell'ora del server del broker: in **Conti → MetaTrader 5 → Ore da aggiungere** correggi la differenza (per esempio −1).

**Pagina Oggi, su misura**
- In fondo a **Oggi** → **Personalizza questa pagina**: scegli quali schede vedere (semaforo, regola, come parti, trade senza contesto, risultati di oggi e della settimana, ultimi trade, Axi, personale, prelievi, scadenze dei token) e in che ordine, e se tenere la routine a sinistra.
- La scelta vale su tutti i tuoi dispositivi. Le sezioni complete restano nelle loro pagine.

**Registro e filtri**
- I pulsanti di filtro (conto, setup, lato, risultato) restano attivi finché non li togli: quando lo sono, in cima alla pagina compare *Filtri attivi* con **Mostra tutto**.
- Il nuovo trade propone il conto del filtro attivo. Se un filtro nascondesse il trade appena salvato, l'app toglie i filtri e lo evidenzia.
- Se l'app si blocca mentre stai scrivendo un trade, la bozza resta (cifrata): dopo lo sblocco la ritrovi in **Registro**.

**Stato in alto**
- *Sincronizzato alle …*: tutto è sul repository.
- *Modifiche da inviare*: ci sono modifiche in coda.
- *Offline: salvato sul dispositivo*: lavori senza rete, le modifiche partono appena torna la connessione.
- *Token non valido o scaduto*: vedi più sotto, *Quando scade un token*.

**Lucchetto**
- Blocca subito l'app.
- Si blocca anche da sola dopo il tempo scelto in **Note → Cassaforte e collegamento** (predefinito 10 minuti), o se resta in background a lungo.
- Dopo 10 PIN sbagliati il dispositivo cancella i propri dati locali. Quelli nel repository restano.

**Origine del trade (facoltativa)**
- È la checklist usata, oppure **Fuori checklist** con il motivo (notizia, lettura discrezionale, FOMO, recupero, test, copertura, altro).
- La aggiungi quando vuoi, insieme a due righe su come l'hai eseguito. Un trade si considera *con contesto* quando ha l'origine e almeno due parole di contesto.
- L'**Analisi** confronta i risultati per origine: checklist A/B/C contro fuori checklist; i trade senza origine compaiono a parte.

**Niente si perde davvero**
- Eliminare un elemento lo sposta nel **Cestino**, da cui puoi ripristinarlo.
- Ogni salvataggio è un commit in `quaderno-dati`: **Note → Cassaforte e collegamento → Cronologia** apre l'elenco completo su GitHub.

**Copia per Claude**
- Prepara un riassunto in chiaro da incollare in una chat con Claude per un parere.
- Incollalo solo in una chat tua.

**Excel e backup completo** sono in chiaro: conservali su un disco cifrato (BitLocker o FileVault) e non inviarli per email.

### Una seconda copia dello storico (consigliata)

Sul piano Free il repository privato non può avere regole di protezione. Per questo conviene tenerne una copia completa sul PC:

1. Installa **GitHub Desktop** → **Clone repository** → `ChartTowerCorpProd/quaderno-dati`.
2. Una volta a settimana: **Fetch origin** → **Pull**.

La copia contiene solo file cifrati e lo storico di tutte le versioni.

### Quando scade un token

Da 7 giorni prima della data che hai annotato in **Scadenze dei token** compare un avviso in cima a ogni pagina; a token scaduto, in alto compare *Token non valido o scaduto*.

1. Crea un nuovo token con le stesse impostazioni del punto 7.
2. Inseriscilo in **Note → Cassaforte e collegamento → Aggiorna token** sul dispositivo giusto. Per MT5 cambialo negli Input dell'EA di **tutti e due** i terminali.
3. Aggiorna la data in **Scadenze dei token**.
4. Elimina il token vecchio da GitHub.

---

## Aggiornamenti

Gli aggiornamenti saranno rari e passano sempre da te.

1. **L'assistente (in VS Code) apre una pull request** su `quaderno`. In cima trovi *Cosa cambia* e *Perché*.
2. **Controlli**: devono essere verdi, altrimenti GitHub non lascia unire.
3. **Tu leggi e premi Squash and merge**. Se qualcosa non ti convince, scrivilo nella PR o all'assistente: corregge sulla stessa PR.
4. **Tu pubblichi**: Actions → **Pubblica l'app** → *Run workflow* (oppure `gh workflow run deploy.yml --repo ChartTowerCorpProd/quaderno --ref main`).
5. **Sui dispositivi** l'aggiornamento arriva alla prima apertura con rete. Se non lo vedi, chiudi e riapri l'app. La versione in uso è in fondo a **Note → Cassaforte e collegamento**.

**Tornare indietro**: nella PR già unita premi **Revert** → si apre una nuova PR → *Merge* → **Pubblica l'app**.

**Dependabot** può aprire PR per aggiornare le azioni di GitHub usate dai workflow. Si approvano come le altre e non serve pubblicare l'app dopo.

---

## Cosa fare se…

| Situazione | Cosa fare |
|---|---|
| Hai dimenticato il PIN | Sblocca con l'impronta o con il codice di recupero, poi imposta un nuovo PIN in **Note → Cassaforte**. |
| Hai perso il codice di recupero ma un dispositivo si apre | Su quel dispositivo: **Note → Cassaforte → Crea un nuovo codice di recupero**. Salvalo subito. |
| Hai perso il codice **e** nessun dispositivo si apre | I dati non sono recuperabili: è il prezzo della cifratura vera. Per questo il codice va tenuto in due posti. |
| Telefono perso o rubato | Revoca subito il token `quaderno-telefono` su GitHub. Poi leggi [SICUREZZA.md](SICUREZZA.md), punto *Dispositivo perso*. |
| Un token è finito dove non doveva | Revocalo, creane uno nuovo e controlla in `quaderno-dati` → *Commits* che non ci siano commit che non riconosci. |
| Temi che qualcuno abbia visto il codice di recupero | Segui *Codice compromesso* in [SICUREZZA.md](SICUREZZA.md). Un codice nuovo da solo non basta. |
| GitHub non risponde | Continua a lavorare: l'app è offline-first e sincronizza appena può. |
| Vuoi togliere l'accesso a un assistente | Il tuo account → Settings → **Applications** (*Authorized OAuth Apps* e *Authorized GitHub Apps*): revoca l'app; in VS Code: *Accounts → Sign out*. |
