import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { env } from "../utils/env";
import type { Show } from "../data/watchlist";
import Button from "../components/Button";
import { ArrowLeft } from "lucide-react";
import AddShowForm from "../components/AddShowForm";


const NewShowPage = () => {

    // shows --> la lista dei titoli, mi serve solo per controllare i doppioni nel form
    const [shows, setShows] = useState<Show[]>([]);

    const navigate = useNavigate();

    useEffect(() => {
        document.title = "Nuovo titolo | Watchbasic";
        // prendo la lista dal backend per sapere quali titoli esistono già
        fetch(env.backendUrl + '/watchlist')
            .then(res => res.json())
            .then(data => setShows(data));
    }, [])

    // POST --> aggiungo un titolo nuovo sul backend
    async function onAddShow(data: Omit<Show, 'id'>) {
        await fetch(env.backendUrl + '/watchlist', {
            method: 'POST',
            body: JSON.stringify(data),
            headers: { 'Content-Type': 'application/json' },
        })
        navigate('/')
    }

    return (
        <div className="flex h-screen justify-center items-center">
            <div className="w-full max-w-md">
                <div className="flex items-center gap-3 mb-4">
                    <Link to={'/'}>
                        <Button onlyIcon variant="secondary">
                            <ArrowLeft />
                        </Button>
                    </Link>
                    <h1 className="font-bold text-4xl">Aggiungi film o serie</h1>
                </div>
                <AddShowForm onSubmit={onAddShow} existingTitles={shows.map(show => show.title)} />

            </div>
        </div>
    )
}

export default NewShowPage