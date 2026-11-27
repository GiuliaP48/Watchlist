# La mia watchlist

Applicazione in React per tenere la lista di film e serie da guardare, divisa in tre pagine: la lista, l'aggiunta di un titolo e il dettaglio. Si possono cercare e filtrare i titoli, scegliere cosa guardare stasera, aggiungerli, segnarli come visti, votarli, modificarli ed eliminarli. I dati sono salvati su un backend (json-server), quindi restano anche ricaricando la pagina.

## Tecnologie

- React + TypeScript (Vite)
- React Router (pagine e indirizzi)
- Tailwind CSS
- clsx + tailwind-merge (funzione `cn`)
- json-server (backend finto che salva i dati in `db.json`)
- concurrently (avvia frontend e backend con un solo comando)
- lucide, lucide-react e morphicons (icone)
- auto-skeleton-react (scheletro mentre i dati caricano)

## Come avviarlo

1. Controlla che nella cartella principale ci sia il file `.env` con l'indirizzo del backend:

```
VITE_BACKEND_URL=http://localhost:3000
```

2. Installa le dipendenze e avvia:

```bash
npm install
npm run dev
```

`npm run dev` avvia insieme il frontend (React) e il backend (json-server sulla porta 3000). Poi apri l'indirizzo che compare nel terminale (di solito http://localhost:5173).

## Funzionalità

### Prima parte
- Lista dei titoli con anno e badge **Film** / **Serie**
- Filtri **Tutti**, **Film**, **Serie**
- Conteggio dei titoli mostrati
- Cliccando un titolo lo scelgo per **«Stasera guardo»** (cliccando di nuovo lo tolgo)

### Seconda parte: form per aggiungere un titolo (un solo stato)
- **Base**: form con titolo, anno e tipo (Film/Serie); il nuovo titolo viene aggiunto alla lista
- **Medio**: più errori per campo, mostrati sotto il campo:
  - titolo obbligatorio, almeno 2 caratteri, non già presente nella lista (senza distinguere maiuscole e minuscole)
  - anno tra il 1900 e l'anno corrente
- **Pro**: dopo il primo invio gli errori si aggiornano mentre si scrive
- **Extra pro**:
  - casella **«Visto»** che barra il titolo
  - **voto da 1 a 5 stelle**; cliccando la stella già scelta il voto si toglie
  - **modifica** di un titolo: il form si riempie, il bottone diventa **«Salva titolo»** e **«Annulla modifica»** rimette i valori di prima; il titolo che sto modificando non conta come doppione

### Terza parte: collegamento al backend (json-server)
- I titoli vengono caricati dal backend con una `fetch` (`GET`)
- Aggiungere (`POST`), modificare (`PUT`) ed eliminare (`DELETE`) un titolo salva il cambiamento sul backend
- Anche **«Visto»** e il **voto** vengono salvati sul backend (`PUT`)
- Bottone **elimina** (cestino) con la rotellina mentre cancella
- Il bottone del form mostra la **rotellina mentre salva** e l'icona cambia: **+** per aggiungere, **salva** per modificare
- Il bottone del form è **disabilitato** mentre salva e quando ci sono errori

### Quarta parte: più pagine
Ogni pagina ha un suo indirizzo:
- **Home** (`/`): la lista con ricerca e filtri. Da qui si apre un titolo (matita) o si va ad aggiungerne uno
- **Nuovo titolo** (`/show/new`): il form per aggiungere un film o una serie; dopo il salvataggio torna alla Home
- **Dettaglio** (`/show/:id`): mostra il titolo aperto (nome, anno, tipo, voto e visto). Da qui si può modificare con il form, eliminare con il cestino, segnare come visto e votare
- Aprendo direttamente l'indirizzo di un titolo (es. `/show/2`) si vede il suo dettaglio
- Mentre i dati caricano compare lo **scheletro** della lista

### Ricerca
- Campo di ricerca sotto il titolo della Home, si invia con **Invio**
- Il **server** restituisce solo i titoli che corrispondono al **titolo** (che lo contengono) **o all'anno** cercato e che rispettano il **filtro attivo**
- Svuotando il campo e premendo Invio ricompaiono tutti i titoli del filtro attivo
- La ricerca sta nell'indirizzo (`?search=...`): ricaricando la pagina la ritrovo nel campo e nei risultati

### Extra pro
- Anche il filtro sta nell'indirizzo (es. `/?search=in&filtro=film`)
- Aprendo un titolo e tornando indietro (freccia, salva o elimina) ritrovo la ricerca, il filtro e i risultati di prima
- Condividendo l'indirizzo della lista, chi lo apre vede la stessa ricerca con lo stesso filtro

## Note

- Il form ha **un solo stato** con dentro i valori dei campi, gli errori, `submitted` (che diventa `true` al primo invio: da lì gli errori si aggiornano mentre scrivo) e `isSubmitting` (che è `true` mentre aspetto la risposta del backend).
- Nel dettaglio il form compare subito, ma il titolo arriva dal backend un attimo dopo. Lo `useState` del form legge i valori solo all'inizio, quindi i campi resterebbero vuoti: per questo `AddShowForm` ha uno `useEffect` che riempie i campi ogni volta che cambia `editingShow`. Così funziona anche «Annulla modifica», che passa al form una copia del titolo e fa ripartire lo `useEffect`.
- Il `PUT` sostituisce tutto il titolo sul backend, quindi mando sempre il titolo intero con solo i campi cambiati, così non si perdono gli altri dati (per esempio `seen` e `rating` quando modifico dal form).
- Per la ricerca faccio **due richieste** al server (una per titolo con `title:contains`, una per anno con `year:eq`) e unisco i risultati senza doppioni, perché con `&` il server cerca solo i titoli che rispettano tutte e due le condizioni.
- Il filtro viene mandato al server con `kind:eq=film` o `kind:eq=serie`; con «Tutti» non mando niente.
- Per tornare alla lista con ricerca e filtro uso `navigate(-1)`, che torna alla pagina di prima.
- Gli `id` dei titoli nuovi li crea il backend.

## Struttura

```
.env                      # indirizzo del backend
db.json                   # i dati salvati dal backend (json-server)
src/
├── components/
│   ├── AddShowForm.tsx   # form per aggiungere e modificare un titolo
│   ├── Button.tsx        # bottone riutilizzabile (primary / secondary / tertiary / danger)
│   ├── Input.tsx         # campo di testo con gli errori sotto
│   └── ShowRow.tsx       # una riga della lista (visto, stelle, badge, modifica, elimina)
├── data/
│   └── watchlist.ts      # il tipo Show e i titoli iniziali
├── pages/
│   ├── HomePage.tsx      # lista, ricerca e filtri (nell'indirizzo), visto, voto, elimina
│   ├── NewShowPage.tsx   # pagina per aggiungere un titolo
│   └── ShowPage.tsx      # dettaglio di un titolo: modifica, elimina, visto e voto
├── utils/
│   ├── cn.ts             # unisce le classi di Tailwind
│   └── env.ts            # legge l'indirizzo del backend dal .env
└── main.tsx              # le pagine e i loro indirizzi (router)
```