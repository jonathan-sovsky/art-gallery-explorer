import { Link, NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { selectFavoriteCount } from '../features/favorites/favoritesSlice'

export default function Header() {
  const favoriteCount = useSelector(selectFavoriteCount)

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link to="/" className="brand">
          <span className="brand__name">Gallery Explorer</span>
          <span className="brand__tag">Art Institute of Chicago collection</span>
        </Link>
        <nav className="site-nav" aria-label="Main">
          <NavLink to="/" end className="site-nav__link">
            Explore
          </NavLink>
          <NavLink to="/favorites" className="site-nav__link">
            Favorites
            {favoriteCount > 0 && (
              <span className="badge" aria-label={`${favoriteCount} saved`}>
                {favoriteCount}
              </span>
            )}
          </NavLink>
        </nav>
      </div>
    </header>
  )
}
