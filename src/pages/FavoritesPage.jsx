import { Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { favoritesCleared, selectFavorites } from '../features/favorites/favoritesSlice'
import ArtworkGrid from '../components/ArtworkGrid'

export default function FavoritesPage() {
  const dispatch = useDispatch()
  const favorites = useSelector(selectFavorites)

  const clearAll = () => {
    if (window.confirm(`Remove all ${favorites.length} favorites?`)) dispatch(favoritesCleared())
  }

  return (
    <div className="container page-pad">
      <title>Favorites · Gallery Explorer</title>
      <header className="page-header">
        <div>
          <p className="eyebrow">Saved on this device</p>
          <h1 className="page-title">Your favorites</h1>
        </div>
        {favorites.length > 0 && (
          <button type="button" className="text-button" onClick={clearAll}>
            Clear all
          </button>
        )}
      </header>

      {favorites.length === 0 ? (
        <div className="empty">
          <p>Nothing saved yet. Tap the heart on any artwork to keep it here.</p>
          <Link to="/" className="button">
            Explore the collection
          </Link>
        </div>
      ) : (
        <>
          <p className="results__summary">
            {favorites.length} {favorites.length === 1 ? 'artwork' : 'artworks'}
          </p>
          <ArtworkGrid artworks={favorites} />
        </>
      )}
    </div>
  )
}
