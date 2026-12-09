//+------------------------------------------------------------------+
//|                                              QuadernoExport.mq5  |
//|  Invia le posizioni chiuse e l'equity del conto al repository    |
//|  privato dei dati, da cui le legge il Quaderno di bordo.         |
//|  NON apre, NON modifica e NON chiude operazioni: legge soltanto. |
//|                                                                  |
//|  Prima di usarlo: Strumenti > Opzioni > Expert Advisors >        |
//|  "Consenti WebRequest per gli URL elencati" e aggiungi           |
//|  https://api.github.com                                          |
//|                                                                  |
//|  Sicurezza: usa un token SOLO per MT5 (Contents lettura e        |
//|  scrittura sul solo repository dei dati, con scadenza). MT5 lo   |
//|  conserva in chiaro nelle impostazioni del PC. Il CSV inviato    |
//|  non e' cifrato: per questo contiene solo gli ultimi 30 giorni;  |
//|  l'app lo importa e da li' in poi lo conserva cifrato.           |
//+------------------------------------------------------------------+
#property copyright   "Quaderno di bordo"
#property version     "2.21"
#define  QUADERNO_VERSIONE "2.21"
#property description "Invia lo storico chiuso e l'equity al repository GitHub privato dei dati."
#property description "Non fa trading: puoi lasciarlo su un grafico qualsiasi."

input string GitHubProprietario = "ChartTowerCorpProd"; // Account (o organizzazione) proprietario del repository
input string GitHubRepo      = "quaderno-dati";    // Repository PRIVATO dei dati
input string GitHubToken     = "";                 // Token dedicato a MT5 (Contents sul solo repository dei dati)
input string Ramo            = "main";             // Ramo del repository
input int    GiorniStorico   = 30;                 // Giorni di storico da inviare (in chiaro: tienili pochi)
input int    OgniSecondi     = 60;                 // Ogni quanti secondi controllare
input int    MinutiEquity    = 60;                 // Ogni quanti minuti aggiornare l'equity anche senza nuovi trade
input bool   CopiaLocale     = false;              // Copia IN CHIARO anche in Common\Files (sconsigliato: lascia false)
input string ContoQuaderno   = "";                 // Conto del quaderno: "axi" sul terminale Axi, "pers" su quello del conto personale
input datetime DaData        = 0;                  // Invia solo i trade chiusi da questa data in poi (0 = nessun limite)

string   g_firma   = "";   // elenco dei trade gia' inviati
datetime g_ultimo  = 0;    // ultimo invio riuscito
string   g_sha     = "";   // versione del file su GitHub

//+------------------------------------------------------------------+
int OnInit()
  {
   EventSetTimer(MathMax(10,OgniSecondi));
   if(GitHubProprietario=="" || GitHubToken=="")
      Print("QuadernoExport: inserisci proprietario GitHub e token nelle impostazioni dell'EA.");
   if(ContoQuaderno!="axi" && ContoQuaderno!="pers")
      Print("QuadernoExport: ContoQuaderno vuoto o non valido: scrivi axi oppure pers (altrimenti decide l'abbinamento nell'app).");
   Print("QuadernoExport: conto ",AccountInfoInteger(ACCOUNT_LOGIN)," -> ",(ContoQuaderno==""?"(da abbinare nell'app)":ContoQuaderno),
         ", trade chiusi dal ",(DaData>0?TimeToString(DaData,TIME_DATE):"(ultimi "+IntegerToString(GiorniStorico)+" giorni)"));
   Stato("Avvio: primo invio in corso...");
   Esporta();
   return(INIT_SUCCEEDED);
  }

void OnDeinit(const int reason)
  {
   EventKillTimer();
   Comment("");
  }

//+------------------------------------------------------------------+
//| Stato visibile sul grafico (e nella scheda Esperti se cambia).    |
//| Non contiene mai il token.                                        |
//+------------------------------------------------------------------+
string g_stato="";
void Stato(const string s)
  {
   if(s!=g_stato)
      Print("QuadernoExport: ",s);
   g_stato=s;
   Comment("QuadernoExport ",QUADERNO_VERSIONE," - conto ",AccountInfoInteger(ACCOUNT_LOGIN)," -> ",(ContoQuaderno==""?"(da abbinare nell'app)":ContoQuaderno),
           "\nRepository: ",GitHubProprietario,"/",GitHubRepo,
           "\n",s);
  }

void OnTimer()
  {
   Esporta();
  }

void OnTradeTransaction(const MqlTradeTransaction &trans,
                        const MqlTradeRequest &request,
                        const MqlTradeResult &result)
  {
   if(trans.type==TRADE_TRANSACTION_DEAL_ADD)
      Esporta();
  }

//+------------------------------------------------------------------+
string Num(const double v,const int d)
  {
   return DoubleToString(v,d);
  }

string Pulisci(string s)
  {
   StringReplace(s,";",",");
   StringReplace(s,"\r"," ");
   StringReplace(s,"\n"," ");
   StringReplace(s,"\"","'");
   return s;
  }

//+------------------------------------------------------------------+
//| Costruisce il CSV: riga #conto, intestazione, una riga a trade    |
//+------------------------------------------------------------------+
string Costruisci(string &firma)
  {
   firma="";
   datetime fine   = TimeCurrent()+86400;
   datetime inizio = TimeCurrent()-(datetime)((long)MathMax(1,MathMin(90,GiorniStorico))*86400);
   if(DaData>inizio)
      inizio=DaData;   // niente storico precedente alla data scelta (meno dati in chiaro nel repository)
   string login =IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN));
   string valuta=AccountInfoString(ACCOUNT_CURRENCY);
   string conto =(ContoQuaderno=="axi" || ContoQuaderno=="pers") ? ContoQuaderno : "";
   string testa="#conto;"+login+";"+valuta+";"+
                Num(AccountInfoDouble(ACCOUNT_BALANCE),2)+";"+
                Num(AccountInfoDouble(ACCOUNT_EQUITY),2)+";"+
                TimeToString(TimeCurrent(),TIME_DATE|TIME_SECONDS)+";"+conto+"\r\n"+
                "account;currency;position;symbol;type;volume;open_time;open_price;close_time;close_price;sl_open;tp_open;sl_close;tp_close;profit;commission;swap;comment\r\n";
   if(!HistorySelect(inizio,fine))
      return testa;

   ulong pos[];
   int   nPos=0;
   int   nDeals=HistoryDealsTotal();
   for(int i=0;i<nDeals;i++)
     {
      ulong tk=HistoryDealGetTicket(i);
      if(tk==0)
         continue;
      long entry=HistoryDealGetInteger(tk,DEAL_ENTRY);
      if(entry!=DEAL_ENTRY_OUT && entry!=DEAL_ENTRY_OUT_BY)
         continue;
      ulong p=(ulong)HistoryDealGetInteger(tk,DEAL_POSITION_ID);
      bool gia=false;
      for(int j=0;j<nPos;j++)
         if(pos[j]==p)
           {
            gia=true;
            break;
           }
      if(!gia)
        {
         ArrayResize(pos,nPos+1,64);
         pos[nPos++]=p;
        }
     }

   string righe="";
   for(int k=0;k<nPos;k++)
     {
      if(!HistorySelectByPosition(pos[k]))
         continue;
      int nd=HistoryDealsTotal();
      double volIn=0,volOut=0,profit=0,comm=0,swap=0,prezzoIn=0,prezzoOut=0;
      double slIn=0,tpIn=0,slOut=0,tpOut=0;
      datetime tIn=0,tOut=0;
      string simbolo="",tipo="",commento="";
      for(int i=0;i<nd;i++)
        {
         ulong tk=HistoryDealGetTicket(i);
         if(tk==0)
            continue;
         long type=HistoryDealGetInteger(tk,DEAL_TYPE);
         if(type!=DEAL_TYPE_BUY && type!=DEAL_TYPE_SELL)
            continue;
         long   entry=HistoryDealGetInteger(tk,DEAL_ENTRY);
         double vol  =HistoryDealGetDouble(tk,DEAL_VOLUME);
         double pr   =HistoryDealGetDouble(tk,DEAL_PRICE);
         profit+=HistoryDealGetDouble(tk,DEAL_PROFIT);
         comm  +=HistoryDealGetDouble(tk,DEAL_COMMISSION)+HistoryDealGetDouble(tk,DEAL_FEE);
         swap  +=HistoryDealGetDouble(tk,DEAL_SWAP);
         datetime t=(datetime)HistoryDealGetInteger(tk,DEAL_TIME);
         if(entry==DEAL_ENTRY_IN)
           {
            if(tIn==0)
              {
               tIn     =t;
               simbolo =HistoryDealGetString(tk,DEAL_SYMBOL);
               tipo    =(type==DEAL_TYPE_BUY ? "buy" : "sell");
               slIn    =HistoryDealGetDouble(tk,DEAL_SL);
               tpIn    =HistoryDealGetDouble(tk,DEAL_TP);
               commento=HistoryDealGetString(tk,DEAL_COMMENT);
              }
            if(volIn+vol>0)
               prezzoIn=(prezzoIn*volIn+pr*vol)/(volIn+vol);
            volIn+=vol;
           }
         else
           {
            if(volOut+vol>0)
               prezzoOut=(prezzoOut*volOut+pr*vol)/(volOut+vol);
            volOut+=vol;
            tOut =t;
            slOut=HistoryDealGetDouble(tk,DEAL_SL);
            tpOut=HistoryDealGetDouble(tk,DEAL_TP);
           }
        }
      if(tIn==0 || volOut<volIn-0.0000001)
         continue;   // ancora aperta o chiusa solo in parte
      int dg=(int)SymbolInfoInteger(simbolo,SYMBOL_DIGITS);
      if(dg<=0)
         dg=5;
      righe+=login+";"+valuta+";"+IntegerToString((long)pos[k])+";"+simbolo+";"+tipo+";"+Num(volIn,2)+";"+
             TimeToString(tIn,TIME_DATE|TIME_SECONDS)+";"+Num(prezzoIn,dg)+";"+
             TimeToString(tOut,TIME_DATE|TIME_SECONDS)+";"+Num(prezzoOut,dg)+";"+
             Num(slIn,dg)+";"+Num(tpIn,dg)+";"+Num(slOut,dg)+";"+Num(tpOut,dg)+";"+
             Num(profit,2)+";"+Num(comm,2)+";"+Num(swap,2)+";"+Pulisci(commento)+"\r\n";
     }
   firma=righe;
   return testa+righe;
  }

//+------------------------------------------------------------------+
void Esporta()
  {
   string firma;
   string csv=Costruisci(firma);
   if(CopiaLocale)
     {
      int h=FileOpen("quaderno_mt5.csv",FILE_WRITE|FILE_TXT|FILE_ANSI|FILE_COMMON);
      if(h!=INVALID_HANDLE)
        {
         FileWriteString(h,csv);
         FileClose(h);
        }
     }
   if(GitHubProprietario=="" || GitHubToken=="")
     {
      Stato("Manca GitHubProprietario o GitHubToken negli Input dell'EA.");
      return;
     }
   bool nuoviTrade=(firma!=g_firma);
   bool tempoEquity=(TimeLocal()-g_ultimo)>=(datetime)(MathMax(5,MinutiEquity)*60);
   if(!nuoviTrade && !tempoEquity)
      return;
   if(Invia(csv))
     {
      g_firma=firma;
      g_ultimo=TimeLocal();
     }
  }

//+------------------------------------------------------------------+
string Intestazioni()
  {
   return "Authorization: Bearer "+GitHubToken+"\r\n"+
          "Accept: application/vnd.github+json\r\n"+
          "X-GitHub-Api-Version: 2022-11-28\r\n"+
          "User-Agent: QuadernoExport\r\n"+
          "Content-Type: application/json\r\n";
  }

string EstraiSha(const string js)
  {
   int p=StringFind(js,"\"sha\":\"");
   if(p<0)
      return "";
   p+=7;
   int e=StringFind(js,"\"",p);
   if(e<0)
      return "";
   return StringSubstr(js,p,e-p);
  }

string Base64(const string testo)
  {
   uchar src[],key[],out[];
   int n=StringToCharArray(testo,src,0,WHOLE_ARRAY,CP_UTF8);
   if(n>0 && src[n-1]==0)
      ArrayResize(src,n-1);
   if(CryptEncode(CRYPT_BASE64,src,key,out)<=0)
      return "";
   string b=CharArrayToString(out,0,WHOLE_ARRAY,CP_ACP);
   StringReplace(b,"\r","");
   StringReplace(b,"\n","");
   return b;
  }

int Richiesta(const string metodo,const string url,const string corpo,string &risposta)
  {
   char dati[],ris[];
   string rh;
   if(corpo!="")
     {
      int n=StringToCharArray(corpo,dati,0,WHOLE_ARRAY,CP_UTF8);
      if(n>0)
         ArrayResize(dati,n-1);
     }
   ResetLastError();
   int c=WebRequest(metodo,url,Intestazioni(),15000,dati,ris,rh);
   risposta=CharArrayToString(ris,0,WHOLE_ARRAY,CP_UTF8);
   if(c==-1)
      Stato("WebRequest bloccato (errore "+IntegerToString(GetLastError())+"): aggiungi https://api.github.com in Strumenti > Opzioni > Expert Advisors > Consenti WebRequest, poi rimetti l'EA sul grafico.");
   return c;
  }

bool Invia(const string csv)
  {
   string percorso="mt5/"+IntegerToString(AccountInfoInteger(ACCOUNT_LOGIN))+".csv";
   string url="https://api.github.com/repos/"+GitHubProprietario+"/"+GitHubRepo+"/contents/"+percorso;
   string b64=Base64(csv);
   if(b64=="")
     {
      Stato("Errore interno: non riesco a preparare il file da inviare.");
      return false;
     }
   for(int tentativo=0;tentativo<2;tentativo++)
     {
      string r;
      if(g_sha=="")
        {
         int g=Richiesta("GET",url+"?ref="+Ramo,"",r);
         if(g==-1)
            return false;
         if(g==200)
            g_sha=EstraiSha(r);
         else
            if(g==401 || g==403)
              {
               Stato("Token rifiutato da GitHub (HTTP "+IntegerToString(g)+"): usa il token quaderno-mt5, non scaduto, con Contents in lettura e scrittura su quaderno-dati.");
               return false;
              }
        }
      string corpo="{\"message\":\"MT5: storico e equity "+TimeToString(TimeLocal(),TIME_DATE|TIME_MINUTES)+"\",\"branch\":\""+Ramo+"\",\"content\":\""+b64+"\"";
      if(g_sha!="")
         corpo+=",\"sha\":\""+g_sha+"\"";
      corpo+="}";
      int c=Richiesta("PUT",url,corpo,r);
      if(c==200 || c==201)
        {
         g_sha=EstraiSha(r);
         Stato("Ultimo invio riuscito: "+TimeToString(TimeLocal(),TIME_DATE|TIME_MINUTES)+" ("+percorso+")");
         return true;
        }
      if(c==409 || c==422)
        {
         g_sha="";   // il file e' cambiato: rilegge la versione e riprova
         continue;
        }
      if(c==404)
         Stato("GitHub risponde 404: controlla GitHubProprietario e GitHubRepo, e che il token includa il repository quaderno-dati.");
      else
         if(c==401 || c==403)
            Stato("Token rifiutato da GitHub (HTTP "+IntegerToString(c)+"): serve Contents in lettura e scrittura su quaderno-dati, token non scaduto.");
         else
            if(c!=-1)
               Stato("GitHub ha risposto "+IntegerToString(c)+": "+StringSubstr(r,0,150));
      return false;
     }
   return false;
  }
//+------------------------------------------------------------------+
