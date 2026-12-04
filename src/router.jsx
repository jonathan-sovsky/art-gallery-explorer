import { createBrowserRouter } from 'react-router-dom'
import App from './App'
import GalleryPage from './pages/GalleryPage'
import ArtworkPage from './pages/ArtworkPage'
import FavoritesPage from './pages/FavoritesPage'
import NotFoundPage from './pages/NotFoundPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <GalleryPage /> },
      { path: 'artwork/:id', element: <ArtworkPage /> },
      { path: 'favorites', element: <FavoritesPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
