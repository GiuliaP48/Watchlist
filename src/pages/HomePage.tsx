import { useEffect, useState } from "react";
import ShowRow from "../components/ShowRow";
import Button from "../components/Button";
import { type Show } from "../data/watchlist";
import { env } from "../utils/env";
import { Link, useNavigate } from "react-router";
import { Plus } from "lucide-react";
import { AutoSkeleton } from "auto-skeleton-react";

type Filtro = 'tutti' | 'film' | 'serie';

function HomePage() {

  const [shows, setShows] = useState<Show[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [filtro, setFiltro] = useState<Filtro>('tutti');

  // loading --> true finché la lista non arriva dal backend
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();

  const selectedShow = shows.find((show) => show.id === selectedId);
  const showFiltrati = shows.filter((show) => filtro === 'tutti' || show.kind === filtro);
  const numFilm = shows.filter((show) => show.kind === 'film').length;
  const numSerie = shows.filter((show) => show.kind === 'serie').length;

  // collego con il backend (db.json)
  useEffect(() => {
    fetch(env.backendUrl + '/watchlist')
      .then(res => res.json())
      .then(data => {
        setShows(data);
        setLoading(false);
        })

  }, [])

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

        {/* 1. filtri */}
        <div className="flex gap-2 mb-6">
          <Button variant={filtro === 'tutti' ? 'primary' : 'secondary'} onClick={() => setFiltro('tutti')}>Tutti</Button>
          <Button variant={filtro === 'film' ? 'primary' : 'secondary'} onClick={() => setFiltro('film')}>Film</Button>
          <Button variant={filtro === 'serie' ? 'primary' : 'secondary'} onClick={() => setFiltro('serie')}>Serie</Button>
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
            : !showFiltrati.length ? <div><p>Non ci sono titoli!</p></div>
              : showFiltrati.map(show =>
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

        {/* 3. conteggio */}
        <p className="text-center mt-6 text-gray-500">
          {shows.length} titoli: {numFilm} film e {numSerie} serie
        </p>

        {/* 4. stasera guardo */}
        {selectedShow && <p className="text-center mt-2 font-semibold">Stasera guardo: {selectedShow.title}</p>}
      </div>
    </section>
  </>
}

export default HomePage
