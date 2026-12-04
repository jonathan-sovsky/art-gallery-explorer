import { useDispatch, useSelector } from 'react-redux'
import { favoriteToggled, selectIsFavorite } from '../features/favorites/favoritesSlice'
import { HeartIcon } from './Icons'

export default function FavoriteButton({ artwork, variant = 'icon' }) {
  const dispatch = useDispatch()
  const isFavorite = useSelector(selectIsFavorite(artwork.id))
  const label = isFavorite ? `Remove “${artwork.title}” from favorites` : `Save “${artwork.title}” to favorites`

  return (
    <button
      type="button"
      className={`fav-button fav-button--${variant}${isFavorite ? ' is-active' : ''}`}
      aria-pressed={isFavorite}
      aria-label={variant === 'icon' ? label : undefined}
      title={variant === 'icon' ? label : undefined}
      onClick={() => dispatch(favoriteToggled(artwork))}
    >
      <HeartIcon filled={isFavorite} />
      {variant === 'full' && <span>{isFavorite ? 'Saved to favorites' : 'Save to favorites'}</span>}
    </button>
  )
}
