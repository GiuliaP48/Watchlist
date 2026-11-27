import { Link, useNavigate, useParams } from "react-router";
import type { Show } from "../data/watchlist";
import { useEffect, useState } from "react";
import Button from "../components/Button";
import { ArrowLeft } from "lucide-react";
import { env } from "../utils/env";
import { AutoSkeleton } from "auto-skeleton-react"
import AddShowForm from "../components/AddShowForm";
import { MorphIcon } from "morphicons/react";
import { cn } from "../utils/cn";
import { Loader2, Trash2 } from "lucide";


const ShowPage = () => {
    // shows --> la lista dei titoli, mi serve per controllare i doppioni nel form
    const [shows, setShows] = useState<Show[]>([]);
    // isDeleting --> true mentre aspetto il backend: fa girare la rotellina sul bottone elimina
    const [isDeleting, setIsDeleting] = useState(false);

    // chiamandola mi riporta automaticamente ad un'altra pagina
    const navigate = useNavigate();

    const { id } = useParams<{ id: string }>();

    // currentShow --> il titolo da modificare: all'inizio è vuoto, quando la fetch
    // risponde setCurrentShow lo riempie e la pagina si "ridisegna" con il titolo giusto
    const [currentShow, setCurrentShow] = useState<Show>();

    useEffect(() => {
        fetch(`${env.backendUrl}/watchlist/${id}`)
            .then(res => res.json())
            .then(data => {
                setCurrentShow(data);
                document.title = `${data.title} | Watchbasic`
            })
    }, [id])

    // prendo la lista dal backend per sapere quali titoli esistono già
    useEffect(() => {
        fetch(env.backendUrl + '/watchlist')
            .then(res => res.json())
            .then(data => setShows(data));
    }, [])

    // PUT --> salvo sul backend il titolo modificato
    async function onUpdateShow(data: Omit<Show, 'id'>) {
        await fetch(`${env.backendUrl}/watchlist/${id}`, {
          method: 'PUT',
            // ...currentShow --> tengo tutto quello che c'era (anche seen e rating), ...data --> sovrascrivo i campi del form
            body: JSON.stringify({ ...currentShow, ...data }),
          headers: { 'Content-Type': 'application/json' },
        });
        navigate(-1)
    }

    // "Visto": inverto seen e lo salvo sul backend
    async function toggleSeen() {
        const res = await fetch(`${env.backendUrl}/watchlist/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ ...currentShow, seen: !currentShow?.seen }),
            headers: { 'Content-Type': 'application/json' },
        });
        // il backend mi risponde con il titolo aggiornato e lo metto nello state
        const updatedShow = await res.json();
        setCurrentShow(updatedShow);
    }

    // voto: se clicco la stella già scelta tolgo il voto, altrimenti metto quello nuovo
    async function rate(voto: number) {
        const res = await fetch(`${env.backendUrl}/watchlist/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ ...currentShow, rating: currentShow?.rating === voto ? undefined : voto }),
            headers: { 'Content-Type': 'application/json' },
        });
        const updatedShow = await res.json();
        setCurrentShow(updatedShow);
    }

    // DELETE --> elimino il titolo dal backend e torno alla home
    async function onDeleteShow() {
        setIsDeleting(true);
        await fetch(`${env.backendUrl}/watchlist/${id}`, {
            method: 'DELETE',
        });
        navigate(-1)
    }

    // per annullare la modifica senza tornare alla home page,
    function resetForm() {
        setCurrentShow({ ...currentShow! })
    }

    return (
        <div className="flex min-h-screen justify-center items-center">
            <div className="w-full max-w-md">

                {/* riga in alto: a sinistra freccia e titolo, a destra il cestino */}
                <div className="flex items-center justify-between gap-4 mb-4">
                    <div className="flex items-center gap-3">
                        {/* navigate(-1) --> torno alla pagina di prima, con la ricerca e il filtro che avevo */}
                        <Button onlyIcon variant="secondary" onClick={() => navigate(-1)}>
                            <ArrowLeft />
                        </Button>
                        {/* se l'ho visto è barrato e grigio, come nella lista */}
                        <h1 className={cn("font-bold text-4xl", currentShow?.seen && "line-through text-gray-400")}>
                            {!currentShow ? "Caricamento..." : currentShow.title}
                        </h1>
                    </div>

                    {/* elimina: come il cestino della lista */}
                    {currentShow &&
                        <Button
                            variant="danger"
                            onlyIcon
                            className={cn(
                                "bg-transparent text-red-600 hover:bg-red-600 hover:text-white",
                                isDeleting && 'animate-spin')}
                            disabled={isDeleting}
                            onClick={onDeleteShow}
                        >
                            <MorphIcon icon={isDeleting ? Loader2 : Trash2} />
                        </Button>}
                </div>

                {/* riga sotto: anno, badge, stelle e visto tutti in fila */}
                {currentShow &&
                    <div className="flex items-center gap-4 text-gray-500">
                        <span>{currentShow.year}</span>
                        <span
                            className={cn(
                                "px-3 py-1 rounded-full text-sm font-semibold",
                                currentShow.kind === 'film' ? "bg-yellow-100 text-yellow-800" : "bg-purple-100 text-purple-800"
                            )}
                        >
                            {currentShow.kind === 'film' ? "Film" : "Serie"}
                        </span>

                        <div className="flex">
                            {[1, 2, 3, 4, 5].map(n =>
                                <button
                                    key={n}
                                    onClick={() => rate(n)}
                                    className={cn("text-2xl text-gray-300 focus:outline-none", currentShow.rating && n <= currentShow.rating && "text-yellow-400")}
                                >★</button>
                            )}
                        </div>

                        <div className="flex items-center gap-2 text-black">
                            <input type="checkbox" checked={currentShow.seen === true} onChange={toggleSeen} />
                            <span>Visto</span>
                        </div>
                    </div>}

                {/* il form per modificare il titolo */}
                <AutoSkeleton loading={!currentShow}>
                    <AddShowForm
                        editingShow={currentShow}
                        existingTitles={shows.filter(show => show.id !== id).map(show => show.title)}
                        onSubmit={onUpdateShow}
                        onCancel={resetForm}
                    />
                </AutoSkeleton>

            </div>
        </div>
    )
    }

export default ShowPage