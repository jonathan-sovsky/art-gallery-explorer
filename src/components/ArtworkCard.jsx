import { useState } from 'react'
import { Link } from 'react-router-dom'
import { altText, aspectRatio } from '../lib/artwork'
import FavoriteButton from './FavoriteButton'

export default function ArtworkCard({ artwork }) {
  const [loaded, setLoaded] = useState(false)
  const ratio = aspectRatio(artwork)

  return (
    <article
      className="card"
      style={{ flexGrow: ratio * 100, flexBasis: `calc(${ratio} * var(--row-height))` }}
    >
      <Link to={`/artwork/${artwork.id}`} className="card__link">
        <div
          className={`card__frame${loaded ? ' is-loaded' : ''}`}
          style={{ aspectRatio: ratio }}
        >
          <img
            src={artwork.image.url}
            width={artwork.image.width ?? undefined}
            height={artwork.image.height ?? undefined}
            alt={altText(artwork)}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
          />
        </div>
        <div className="card__caption">
          <h3 className="card__title">{artwork.title}</h3>
          <p className="card__meta">
            {[artwork.artist, artwork.date].filter(Boolean).join(' · ')}
          </p>
        </div>
      </Link>
      <FavoriteButton artwork={artwork} />
    </article>
  )
}
