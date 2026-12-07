# Sicurezza

Obiettivo: i dati del quaderno (strategie, numeri dei conti, trade, diario) sono leggibili solo da te, anche se il programma è pubblico, il repository dei dati viene violato o un dispositivo viene perso.

## In breve

- **Cifratura end-to-end.** Tutto viene cifrato sul dispositivo prima di partire. GitHub conserva solo file illeggibili.
- **Nessun server e nessun servizio terzo.** L'app parla solo con `api.github.com`. Usa i caratteri del sistema: nessun carattere, script o foglio di stile arriva da altri siti.
- **Solo crittografia simmetrica a 256 bit** per i dati. È il tipo di crittografia meno toccato dalle vulnerabilità e dalla minaccia quantistica di cui si parla in questo periodo.
- **Chiavi solo tue**: impronta o PIN sul dispositivo e codice di recupero su carta o nel gestore password.
- **Il programma cambia solo tramite pull request che approvi tu**, con controlli automatici, e si pubblica solo quando lanci tu il comando.

## Dove sta cosa

| Elemento | Dove | Protezione |
|---|---|---|
| Programma | `quaderno` (pubblico) e `charttowercorpprod.github.io/quaderno` | Nessun dato dentro. Modifiche solo via PR + controlli. Pubblicazione manuale dal ramo `main`. |
| Dati | `quaderno-dati` (privato): `dati/*.enc` | AES-256-GCM con la chiave dati. Ogni file è legato al proprio percorso. |
| Chiave dati avvolta | `quaderno-dati/chiave.json` | Si apre solo con il codice di recupero (PBKDF2, 600.000 iterazioni). |
| Storico MT5 | `quaderno-dati/mt5/<conto>.csv` | **In chiaro** nel repository privato: al massimo gli ultimi 30 giorni, e solo dalla data `DaData` scelta nell'EA. Vedi *Limiti noti*. |
| Copia locale | memoria del browser su ogni dispositivo | Cifrata con la chiave dati. La chiave dati è avvolta da impronta (passkey PRF) e/o PIN. |
| Token GitHub | dentro la copia locale cifrata. Per MT5: nelle impostazioni dell'EA | Un token per dispositivo, solo `Contents` sul solo `quaderno-dati`, scadenza 90 giorni. |
| Codice di recupero | carta + gestore password | 125 bit casuali. Non è mai salvato in chiaro da nessuna parte. |

## Le scelte crittografiche

Tutto usa **WebCrypto**, la crittografia integrata nel browser. Non c'è crittografia scritta a mano né librerie di terzi.

**Cifratura dei dati**
- **AES-256-GCM**: cifratura autenticata. Un file manomesso o spostato di percorso viene rifiutato, non letto male.
- IV casuale di 96 bit a ogni salvataggio. Il percorso del file è il dato associato (AAD).

**La chiave dati**
- 256 bit casuali (`crypto.getRandomValues`), generati una volta sola.
- Non lascia mai il dispositivo in chiaro.

**Codice di recupero**
- 25 caratteri da un alfabeto di 32 (125 bit), senza caratteri ambigui.
- Ne deriva una chiave con **PBKDF2-HMAC-SHA-256** a 600.000 iterazioni, il valore raccomandato oggi da OWASP.
- Con 125 bit casuali un attacco a forza bruta non è praticabile, nemmeno con un computer quantistico: l'algoritmo di Grover dimezza i bit effettivi, che restano oltre 60 con in più il costo di PBKDF2.

**Impronta / Face ID**
- Si usa l'estensione **PRF** delle passkey: l'autenticatore del dispositivo produce un segreto simmetrico che esiste solo dopo la verifica biometrica.
- Da quel segreto si ricava la chiave con **HKDF-SHA-256**.
- La cifratura non dipende dalla firma a chiave pubblica della passkey.

**PIN**
- Almeno 8 caratteri, PBKDF2 a 600.000 iterazioni.
- Dopo 10 tentativi sbagliati l'app cancella i dati locali.

**Modifica di `chiave.json`**
- Il file contiene una prova cifrata con la chiave dati e legata a tutto il contenuto della chiave avvolta (`recupero`).
- I dispositivi accettano una nuova versione solo se la prova è valida per quel contenuto: una prova copiata da un'altra versione del file viene rifiutata.
- Chi ruba un token può scrivere nel repository ma non conosce la chiave dati, quindi non può sostituire il codice di recupero.
- Può solo rimettere una versione precedente e autentica di `chiave.json`, che è comunque già nello storico: vedi *Limiti noti*, punto 7.

**Perché solo crittografia simmetrica**
- Gli attacchi quantistici e la migrazione verso algoritmi post-quantistici riguardano soprattutto la crittografia a chiave pubblica (RSA, curve ellittiche), usata per scambiare chiavi e firmare.
- AES con chiavi a 256 bit resta il riferimento anche nei piani post-quantistici: CNSA 2.0 della NSA, per esempio, richiede proprio AES-256.
- Così i dati salvati oggi non diventano leggibili se un domani cade un algoritmo a chiave pubblica (lo scenario "raccogli ora, decifra dopo").

**Dove resta la chiave pubblica**
- Il collegamento HTTPS con GitHub e con il sito dell'app è gestito dal browser e da GitHub.
- Se un giorno venisse compromesso, chi intercetta vedrebbe dati già cifrati e il token, che si revoca.
- Tieni **browser e sistema operativo aggiornati**: sono loro a portare le difese nuove, compreso lo scambio di chiavi post-quantistico.

## La pagina dell'app

- **Content Security Policy** severa: solo script dell'app stessa, nessuno script inline, nessun carattere né foglio di stile esterno, connessioni solo verso `api.github.com`, nessun `eval`, nessun form verso l'esterno, referrer disattivato.
- L'app non si avvia se un altro sito la carica dentro la propria pagina (protezione dal *clickjacking*).
- La pagina chiede al browser di non tradurla (`translate="no"`): la traduzione automatica manderebbe a un servizio esterno il testo visibile, dati compresi. Se un browser la propone comunque, rifiuta e scegli *Non tradurre mai questo sito*.
- Il testo che scrivi viene sempre trattato come testo, mai come codice. Nelle note in Markdown sono ammessi solo link `https://`.
- Nessuna dipendenza npm, nessun CDN di script, nessuna statistica o tracciamento.
- Il funzionamento offline mette in cache solo i file dell'app, mai le risposte di GitHub.

## Come cambia il programma

- Ogni modifica passa da una **pull request** su `quaderno`. Non si può scrivere direttamente su `main` (regola del repository).
- Il workflow **Controlli** verifica: sintassi, cifratura, unione dei dati, CSP, assenza di script inline, indirizzi esterni ammessi, coerenza della versione e assenza di dati personali, token o codici nei file.
- La pubblicazione parte solo a mano e solo da `main`. Rifà i controlli e mostra l'impronta SHA-256 di ogni file pubblicato.
- I workflow usano solo azioni di GitHub, fissate allo SHA del commit (il tag è scritto accanto come commento), con permessi minimi. Dependabot propone gli aggiornamenti con PR.
- Gli assistenti AI lavorano solo su `quaderno`. Il tuo accesso a GitHub in VS Code e nella riga di comando `gh` vede tutti i repository del tuo account, `quaderno-dati` compreso: per questo le istruzioni (`CLAUDE.md`, `.github/copilot-instructions.md`) vietano di toccare `quaderno-dati` e ogni azione su GitHub richiede la tua conferma.

## Limiti noti (e come li gestiamo)

**1. Il CSV di MT5 è in chiaro nel repository privato**
- Perché: l'EA non ha la chiave dati, ed è meglio così, perché il PC con MT5 non deve poter aprire la cassaforte.
- Mitigazione: contiene solo i trade chiusi negli ultimi 30 giorni (e non prima di `DaData`), saldo, equity e l'etichetta del conto (`axi` o `pers`). Il repository è privato. Il token MT5 è separato e revocabile.
- L'EA può anche salvare una copia in chiaro sul PC (`CopiaLocale`, spenta per impostazione predefinita): lasciala spenta.
- Se vuoi zero dati in chiaro, puoi non usare l'EA e importare il CSV a mano dall'app.

**2. Il dominio è condiviso tra i siti del tuo account**
- Tutti i siti GitHub Pages di `ChartTowerCorpProd` stanno sotto `charttowercorpprod.github.io`, che per il browser è un'unica origine.
- Un altro tuo sito su Pages potrebbe leggere la copia locale (cifrata) o mostrare una falsa schermata di sblocco.
- Mitigazione: nessun altro repository del tuo account deve pubblicare su Pages, compreso un eventuale `ChartTowerCorpProd.github.io`. Controllalo in ogni repository, alla voce *Settings → Pages*.
- Se in futuro serve, il quaderno può passare a un dominio suo con una PR.

**3. Repository privato senza regole di protezione (piano Free)**
- Chi ha un token valido potrebbe riscrivere lo storico di `quaderno-dati`.
- Sull'account personale non esistono l'approvazione dei token né il blocco dei token *classic* (sono impostazioni delle organizzazioni).
- Mitigazione: un token fine-grained per dispositivo, solo su `quaderno-dati`, scadenza 90 giorni; nessun token classic sull'account; due fattori attivi; copia completa con GitHub Desktop.

**4. Il PIN è attaccabile fuori dall'app**
- Il limite dei 10 tentativi vale dentro l'app. Chi copia la memoria di un dispositivo può provare PIN all'infinito, rallentato solo da PBKDF2.
- Per questo il PIN deve essere lungo: una frase di 3-4 parole è meglio di 8 cifre. Dove possibile usa l'impronta.

**5. Un dispositivo infetto vede quello che vedi tu**
- Nessuna app nel browser si difende da un malware che legge lo schermo o la tastiera.
- Sistema aggiornato, niente estensioni del browser inutili, account del PC con password.

**6. Esportazioni in chiaro**
- Excel, backup completo e "Copia per Claude" sono in chiaro per definizione: trattali come documenti riservati.

**7. Versioni precedenti dei file**
- Ogni file cifrato è legato al proprio percorso, non alla propria versione.
- Chi ha un token valido può rimettere nel repository una versione precedente e autentica di un file (per esempio `dati/trade-2026-11.enc` di una settimana fa): l'app la accetta come una modifica arrivata da un altro dispositivo.
- Non può leggere né inventare dati. Mitigazione: la copia con GitHub Desktop, lo storico completo e il controllo mensile dei commit. Un commit che non riconosci si annulla ripristinando il file dallo storico.

**8. Cosa si vede senza la chiave**
- Il contenuto è cifrato, ma nel repository privato restano visibili date e ore dei commit, i nomi dei file (uno al mese per giornate e trade, per esempio `dati/trade-2026-11.enc`) e la loro dimensione.
- Da questi si può capire in quali giorni e mesi usi l'app e, a grandi linee, quanto scrivi. I messaggi dei commit dell'app sono generici (*Quaderno: aggiornamento cifrato*) e non dicono cosa è cambiato.
- Il CSV di MT5 resta in chiaro: vedi il punto 1.

**9. Nessuna rotazione automatica della chiave dati**
- Un nuovo codice di recupero non cambia la chiave dati. Il vecchio `chiave.json` resta nello storico Git.
- Vedi *Codice compromesso*.

## Procedure di emergenza

### Dispositivo perso o rubato

1. Revoca subito il suo token: GitHub → *Settings → Developer settings → Fine-grained tokens* → token del dispositivo → **Delete**.
2. Se lo sblocco era solo l'impronta, o il PIN era lungo, i dati locali restano protetti.
3. Se il PIN era corto o facile, considera i dati esposti e segui *Codice compromesso*.

### Token esposto

1. Revoca il token e creane uno nuovo.
2. In `quaderno-dati` → *Commits*, verifica che non ci siano commit che non riconosci.
3. I dati restano cifrati: il token da solo non li apre.

### Codice compromesso

Vale se qualcuno ha visto il codice di recupero o se un PIN debole era su un dispositivo perso. Bisogna creare una chiave dati nuova:

1. Crea un nuovo repository **privato**, per esempio `quaderno-dati-2`, con README.
2. Nell'app: **Note → Backup completo (JSON)**.
3. **Note → Cassaforte e collegamento → Cancella i dati da questo dispositivo**.
4. Riapri l'app → collega `quaderno-dati-2` → **crea una nuova cassaforte**, con nuovo codice di recupero → importa il backup come dati iniziali.
5. Collega gli altri dispositivi al nuovo repository con nuovi token.
6. Nell'EA cambia `GitHubRepo`.
7. Revoca i vecchi token. Elimina il backup in chiaro.
8. Quando tutto funziona, elimina `quaderno-dati` (*Settings → Danger zone*).

### Codice di recupero perso

- Se almeno un dispositivo si sblocca: **Note → Cassaforte e collegamento → Crea un nuovo codice di recupero**.
- Se nessuno si sblocca: i dati non sono recuperabili da nessuno. È la garanzia che nessun altro possa farlo.

## Controllo periodico (5 minuti al mese)

- [ ] `quaderno-dati` → *Commits*: solo commit tuoi (app ed EA).
- [ ] Il tuo account → *Settings → Developer settings → Personal access tokens*: tra i *Fine-grained tokens* solo `quaderno-pc`, `quaderno-telefono`, `quaderno-mt5`; nessun token *classic*.
- [ ] Il tuo account → *Settings → Applications*: nessuna app autorizzata che non riconosci.
- [ ] Nessun altro repository del tuo account pubblica su Pages.
- [ ] GitHub Desktop: *Fetch* + *Pull* della copia di `quaderno-dati`.
- [ ] Browser e sistema aggiornati su PC e telefono.
