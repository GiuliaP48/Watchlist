import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createBrowserRouter, RouterProvider } from 'react-router'
import HomePage from './pages/HomePage.tsx'
import NewShowPage from './pages/NewShowPage.tsx'
import ShowPage from './pages/ShowPage.tsx'

const router = createBrowserRouter([
  {
    path: '/',
    element: <HomePage />
  },
  {
    path: '/show/new',
    element: <NewShowPage />
  },
  {
    // :id --> parte dell'indirizzo che cambia: è l'id del titolo (lo leggo con useParams)
    path: '/show/:id',
    element: <ShowPage />
  }
])

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
