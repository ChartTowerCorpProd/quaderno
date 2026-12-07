# Quaderno di bordo

App personale per il trading: routine della giornata, checklist operative, registro dei trade con il loro contesto, conti (Axi Select e conto personale), diario e note.

Funziona da PC e da telefono come un'app installata, anche offline, e si sincronizza con un repository GitHub privato.

**App:** https://charttowercorpprod.github.io/quaderno/

## Dove sta cosa

| Cosa | Dove | Chi può leggerlo |
|---|---|---|
| Il programma (questo repository) | `ChartTowerCorpProd/quaderno`, pubblico | chiunque: non contiene dati, chiavi né strategie |
| I dati (routine, trade, conti, diario, note) | `ChartTowerCorpProd/quaderno-dati`, **privato** | solo i tuoi dispositivi: file cifrati AES-256-GCM |
| Le chiavi | i tuoi dispositivi (impronta / PIN) e il tuo codice di recupero | solo tu |

Il programma non ha server, non usa servizi a pagamento e non carica codice di terzi: parla solo con `api.github.com`.

## Documenti

- [Guida: installazione, uso quotidiano e aggiornamenti](docs/GUIDA.md)
- [Sicurezza: come sono protetti i dati e cosa fare se qualcosa va storto](docs/SICUREZZA.md)
- [Migrazione a un altro account GitHub](docs/MIGRAZIONE.md)
- [Novità per versione](CHANGELOG.md)

## Struttura

```
app/        il programma pubblicato (HTML, CSS, JavaScript senza dipendenze)
  core.js   cifratura, unione dei dati, Excel: funzioni pure, testate
  app.js    interfaccia, cassaforte, sincronizzazione
  sw.js     funzionamento offline
ea/         Expert Advisor per MetaTrader 5 (legge soltanto, non fa trading)
tests/      controlli automatici
docs/       guida e sicurezza
```

## Controlli

Servono solo Node.js 20 o successivo, nessuna installazione:

```
node tests/core.test.mjs
node tests/static.test.mjs
```

Gli stessi controlli girano da soli su ogni pull request (workflow **Controlli**). La pubblicazione parte solo a mano dal workflow **Pubblica l'app**.

Uso personale. Il codice è visibile ma non è concesso in licenza per altri usi.
