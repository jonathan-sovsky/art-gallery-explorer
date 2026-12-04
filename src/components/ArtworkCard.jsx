import { useState } from 'react'
import { Link } from 'react-router-dom'
import { altText, aspectRatio, imageUrl } from '../lib/artwork'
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
          style={{
            aspectRatio: ratio,
            backgroundImage: artwork.thumbnail?.lqip ? `url(${artwork.thumbnail.lqip})` : undefined,
          }}
        >
          <img
            src={imageUrl(artwork.image_id, 400)}
            srcSet={`${imageUrl(artwork.image_id, 400)} 400w, ${imageUrl(artwork.image_id, 843)} 843w`}
            sizes="(max-width: 600px) 60vw, 360px"
            alt={altText(artwork)}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
          />
        </div>
        <div className="card__caption">
          <h3 className="card__title">{artwork.title}</h3>
          <p className="card__meta">
            {[artwork.artist_title, artwork.date_display].filter(Boolean).join(' · ')}
          </p>
        </div>
      </Link>
      <FavoriteButton artwork={artwork} />
    </article>
  )
}
