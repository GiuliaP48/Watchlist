import { useEffect, useState } from "react";
import ShowRow from "../components/ShowRow";
import Button from "../components/Button";
import { type Show } from "../data/watchlist";
import { env } from "../utils/env";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Plus, Search } from "lucide-react";
import { AutoSkeleton } from "auto-skeleton-react";
import Input from "../components/Input";

type Filtro = 'tutti' | 'film' | 'serie';

function HomePage() {

  const [shows, setShows] = useState<Show[]>([]);
  const [selectedId, setSelectedId] = useState<string>();

  // loading --> true finché la lista non arriva dal backend
  const [loading, setLoading] = useState(true);

  // searchParams --> i parametri nell'indirizzo (?search=...), così ricaricando ritrovo la ricerca
  const [searchParams, setSearchParams] = useSearchParams();
  // searchShow --> quello che scrivo nel campo, parte dall'ultima ricerca inviata
  const [searchShow, setSearchShow] = useState(searchParams.get('search') || "");
  // filtro --> preso dall'indirizzo (?filtro=...): se non c'è vale "tutti"
  const filtro = (searchParams.get('filtro') || 'tutti') as Filtro;

  const navigate = useNavigate();

  const selectedShow = shows.find((show) => show.id === selectedId);

  // carico dal server i titoli che corrispondono al testo (titolo o anno) e al filtro attivo
  async function loadShows(text: string, filtro: Filtro) {
    setLoading(true);
    // kind --> il filtro per il server: con "tutti" resta vuoto e arrivano film e serie
    const kind = filtro === 'tutti' ? '' : `kind:eq=${filtro}`;

    // campo vuoto: prendo tutti i titoli del filtro attivo
    if (!text) {
      const res = await fetch(`${env.backendUrl}/watchlist?${kind}`);
      const data = await res.json();
      setShows(data);
      setLoading(false);
      return;
    }

    // titoli che contengono il testo
    const resTitle = await fetch(`${env.backendUrl}/watchlist?title:contains=${text}&${kind}`);
    const byTitle: Show[] = await resTitle.json();
    // titoli di quell'anno
    const resYear = await fetch(`${env.backendUrl}/watchlist?year:eq=${text}&${kind}`);
    const byYear: Show[] = await resYear.json();
    // unisco le due liste senza doppioni
    const altri = byYear.filter(show => !byTitle.some(s => s.id === show.id));
    setShows([...byTitle, ...altri]);
    setLoading(false);
  }

  // riparte quando cambia la ricerca nell'indirizzo o il filtro
  useEffect(() => {
    document.title = "Watchbasic";
    setSearchShow(searchParams.get('search') || "");
    loadShows(searchParams.get('search') || "", filtro);
  }, [searchParams, filtro])


  // scrivo ricerca e filtro nell'indirizzo: la ricerca solo se c'è, il filtro solo se non è "tutti"
  function updateParams(search: string, filtro: Filtro) {
    const params: { search?: string; filtro?: string } = {};
    if (search) params.search = search;
    if (filtro !== 'tutti') params.filtro = filtro;
    setSearchParams(params);
  }

  // premendo Invio metto la ricerca nell'indirizzo (o la tolgo se il campo è vuoto)
  function searchShows(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    updateParams(searchShow.trim(), filtro);
  }

  // "Visto": inverto seen del titolo cliccato e lo salvo sul backend
  async function toggleSeen(id: string) {
    // cerco nella lista il titolo cliccato
    const show = shows.find(s => s.id === id);
    // se non lo trovo mi fermo
    if (!show) return;

    const res = await fetch(`${env.backendUrl}/watchlist/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...show, seen: !show.seen }),
      headers: { 'Content-Type': 'application/json' },
    });
    // il backend mi risponde con il titolo aggiornato
    const updatedShow = await res.json();
    // nello state sostituisco il titolo vecchio con quello aggiornato, gli altri restano uguali
    setShows(prev => prev.map(s => s.id === updatedShow.id ? updatedShow : s));
  }

  // voto: se clicco la stella già scelta tolgo il voto, altrimenti metto quello nuovo, e lo salvo sul backend
  async function rate(id: string, voto: number) {
    // cerco nella lista il titolo cliccato
    const show = shows.find(s => s.id === id);
    // se non lo trovo mi fermo
    if (!show) return;

    const res = await fetch(`${env.backendUrl}/watchlist/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ ...show, rating: show.rating === voto ? undefined : voto }),
      headers: { 'Content-Type': 'application/json' },
    });
    // il backend mi risponde con il titolo aggiornato
    const updatedShow = await res.json();
    // nello state sostituisco il titolo vecchio con quello aggiornato, gli altri restano uguali
    setShows(prev => prev.map(s => s.id === updatedShow.id ? updatedShow : s));
  }

  // DELETE --> elimino il titolo dal backend
  async function onDeleteShow(id: string) {
    await fetch(`${env.backendUrl}/watchlist/${id}`, {
      method: 'DELETE',
    });
    setShows(prev => prev.filter(show => show.id !== id))
  }

  return <>
    <section className="min-h-screen flex justify-center items-center p-6">
      <div className="w-full max-w-xl">

        {/* titolo e bottone per aggiungere un titolo nuovo */}
        <div className="flex items-center justify-between gap-4 mb-8">
          <h1 className="font-bold text-4xl">La mia watchlist</h1>

          {/* Link --> mi porta alla pagina "Nuovo titolo" */}
          <Link to={'/show/new'}>
            <Button variant="primary">
              <Plus /> Aggiungi film o serie
            </Button>
          </Link>
        </div>

        {/* ricerca: si invia con Invio */}
        <form onSubmit={searchShows} className="relative mb-6">
          <Input className="pl-12" placeholder="Cerca per titolo o anno..." value={searchShow} onChange={(valore) => setSearchShow(valore)} />
          <Search className="size-5 opacity-60 absolute left-4 top-1/2 -translate-y-1/2" />
        </form>

        {/* 1. filtri */}
        <div className="flex gap-2 mb-6">
          <Button variant={filtro === 'tutti' ? 'primary' : 'secondary'} onClick={() => updateParams(searchParams.get('search') || "", 'tutti')}>Tutti</Button>
          <Button variant={filtro === 'film' ? 'primary' : 'secondary'} onClick={() => updateParams(searchParams.get('search') || "", 'film')}>Film</Button>
          <Button variant={filtro === 'serie' ? 'primary' : 'secondary'} onClick={() => updateParams(searchParams.get('search') || "", 'serie')}>Serie</Button>
        </div>

        {/* 2. lista: mentre carica mostro lo scheletro, se è vuota un messaggio, altrimenti i titoli */}
        <div className="flex flex-col gap-3">
          {loading ? <AutoSkeleton loading>
            {/* div con gap --> stacco le righe finte tra loro, come quelle vere */}
            <div className="flex flex-col gap-3">
              <ShowRow show={{ id: "", title: "", year: 0, kind: 'film' }} />
              <ShowRow show={{ id: "", title: "", year: 0, kind: 'film' }} />
              <ShowRow show={{ id: "", title: "", year: 0, kind: 'film' }} />
              <ShowRow show={{ id: "", title: "", year: 0, kind: 'film' }} />
            </div>
          </AutoSkeleton>
            : !shows.length ? <div><p>Non ci sono titoli!</p></div>
              : shows.map(show =>
                <ShowRow
                  show={show}
                  key={show.id}
                  onClick={() => setSelectedId(show.id === selectedId ? undefined : show.id)}
                  active={show.id === selectedId}
                  onToggleSeen={() => toggleSeen(show.id)}
                  onRate={(voto) => rate(show.id, voto)}
                  onEdit={() => navigate(`/show/${show.id}`)}
                  onDelete={() => onDeleteShow(show.id)}
                />
              )}
        </div>

        {/* 3. conteggio dei titoli trovati */}
        <p className="text-center mt-6 text-gray-500">
          {shows.length} titoli
        </p>

        {/* 4. stasera guardo */}
        {selectedShow && <p className="text-center mt-2 font-semibold">Stasera guardo: {selectedShow.title}</p>}
      </div>
    </section>
  </>
}

export default HomePage
