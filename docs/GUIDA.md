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

## 10. MetaTrader 5

1. In MT5: **Strumenti → Opzioni → Expert Advisors** → spunta *Consenti WebRequest per gli URL elencati* → aggiungi `https://api.github.com`.
2. **File → Apri cartella dati → MQL5 → Experts**: copia `ea/QuadernoExport.mq5`.
3. Aprilo in MetaEditor e premi **Compila** (F7).
4. In MT5, nel Navigatore → **Aggiorna** → trascina **QuadernoExport** su un grafico qualsiasi.
5. Nella scheda *Input*:
   - `GitHubProprietario` = `ChartTowerCorpProd`
   - `GitHubRepo` = `quaderno-dati`
   - `GitHubToken` = il token `quaderno-mt5`
   - `GiorniStorico` = `30`
   - `CopiaLocale` = `false` (predefinito): lascialo così, altrimenti l'EA salva anche una copia in chiaro sul PC

L'EA non apre, non modifica e non chiude trade.

Funziona così:
- Quando chiudi un trade, e ogni ora per l'equity, l'EA invia gli ultimi 30 giorni.
- L'app li importa, li cifra e li mette in **Registro → Da contestualizzare**.
- Funziona solo con MT5 aperto (PC acceso).

Per collegare il numero di conto MT5 al conto giusto: **Conti → MetaTrader 5** (Axi in dollari o Personale in euro).

---

## Uso quotidiano

**Stato in alto**
- *Sincronizzato alle …*: tutto è sul repository.
- *Modifiche da inviare*: ci sono modifiche in coda.
- *Offline: salvato sul dispositivo*: lavori senza rete, le modifiche partono appena torna la connessione.
- *Token non valido o scaduto*: vedi più sotto, *Quando scade un token*.

**Lucchetto**
- Blocca subito l'app.
- Si blocca anche da sola dopo il tempo scelto in **Note → Cassaforte e collegamento** (predefinito 10 minuti), o se resta in background a lungo.
- Dopo 10 PIN sbagliati il dispositivo cancella i propri dati locali. Quelli nel repository restano.

**Ogni trade ha un'origine**
- È la checklist usata, oppure **Fuori checklist** con il motivo (notizia, lettura discrezionale, FOMO, recupero, test, copertura, altro).
- Va aggiunto un contesto di almeno due parole e 10 caratteri (per i setup scartati non serve).
- Senza origine il trade non si salva. Quelli importati da MT5 restano nel filtro **Da contestualizzare** finché non li completi.
- L'**Analisi** confronta i risultati per origine: checklist A/B/C contro fuori checklist.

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

In alto compare *Token non valido o scaduto*. Crea un nuovo token con le stesse impostazioni del punto 7 e inseriscilo in **Note → Cassaforte e collegamento → Aggiorna token**. Per MT5 cambialo negli Input dell'EA. Infine elimina il token scaduto da GitHub.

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
