import { useCallback, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useGetArtworkQuery } from '../services/museumApi'
import { altText, aspectRatio, htmlToParagraphs } from '../lib/artwork'
import FavoriteButton from '../components/FavoriteButton'
import Lightbox from '../components/Lightbox'
import { ArrowLeftIcon, ExpandIcon, ExternalIcon } from '../components/Icons'
import NotFoundPage from './NotFoundPage'

function BackLink() {
  const navigate = useNavigate()
  const location = useLocation()
  // "default" means this page was opened directly, so there's no gallery to go back to.
  if (location.key === 'default') {
    return (
      <Link to="/" className="back-link">
        <ArrowLeftIcon /> Explore the collection
      </Link>
    )
  }
  return (
    <button type="button" className="back-link" onClick={() => navigate(-1)}>
      <ArrowLeftIcon /> Back
    </button>
  )
}

function DetailSkeleton() {
  return (
    <div className="container page-pad" aria-busy="true">
      <BackLink />
      <div className="detail detail--skeleton">
        <div className="detail__media">
          <div className="detail__frame" style={{ aspectRatio: 0.8, '--ratio': 0.8 }} />
        </div>
        <div className="detail__info">
          <div className="skeleton-line skeleton-line--short" />
          <div className="skeleton-line skeleton-line--title" />
          <div className="skeleton-line" />
          <div className="skeleton-line" />
        </div>
      </div>
    </div>
  )
}

export default function ArtworkPage() {
  const { id } = useParams()
  const isValidId = /^\d+$/.test(id)
  const { data: artwork, isLoading, isError, error, refetch } = useGetArtworkQuery(id, { skip: !isValidId })
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const closeLightbox = useCallback(() => setLightboxOpen(false), [])

  if (!isValidId || error?.status === 404) {
    return <NotFoundPage message="That artwork isn’t in the collection." />
  }

  if (isError) {
    return (
      <div className="container page-pad">
        <BackLink />
        <div className="notice">
          <p>We couldn’t load this artwork.</p>
          <button type="button" className="button" onClick={() => refetch()}>
            Try again
          </button>
        </div>
      </div>
    )
  }

  if (isLoading || !artwork) return <DetailSkeleton />

  const paragraphs = htmlToParagraphs(artwork.description)
  const ratio = aspectRatio(artwork, { clamp: false })
  const details = [
    ['Artist', artwork.artistDisplay],
    ['Date', artwork.date],
    ['Culture', artwork.culture],
    ['Medium', artwork.technique],
    ['Measurements', artwork.measurements],
    ['Department', artwork.department],
    ['On view', artwork.location],
    ['Credit line', artwork.creditLine],
    ['Accession number', artwork.accessionNumber],
    ['License', artwork.license],
  ].filter(([, value]) => value)

  return (
    <div className="container page-pad">
      <title>{`${artwork.title} · Gallery Explorer`}</title>
      <BackLink />

      <article className="detail">
        <div className="detail__media">
          {artwork.image ? (
            <button
              type="button"
              className="detail__frame"
              style={{ aspectRatio: ratio ?? 'auto', '--ratio': ratio ?? 1 }}
              onClick={() => setLightboxOpen(true)}
              aria-label="View larger image"
            >
              <img
                src={artwork.image.url}
                width={artwork.image.width ?? undefined}
                height={artwork.image.height ?? undefined}
                alt={altText(artwork)}
              />
              <span className="detail__zoom">
                <ExpandIcon /> View larger
              </span>
            </button>
          ) : (
            <div className="detail__frame detail__frame--empty">No image available</div>
          )}
        </div>

        <div className="detail__info">
          {artwork.type && <p className="eyebrow">{artwork.type}</p>}
          <h1 className="detail__title">{artwork.title}</h1>
          {artwork.artist && <p className="detail__artist">{artwork.artist}</p>}

          <div className="detail__actions">
            <FavoriteButton artwork={artwork} variant="full" />
            {artwork.url && (
              <a className="button button--ghost" href={artwork.url} target="_blank" rel="noreferrer">
                View on clevelandart.org <ExternalIcon width={16} height={16} />
              </a>
            )}
          </div>

          {paragraphs.length > 0 && (
            <div className="detail__description">
              {paragraphs.map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </div>
          )}

          {artwork.didYouKnow && (
            <aside className="detail__aside">
              <p className="eyebrow">Did you know?</p>
              <p>{artwork.didYouKnow}</p>
            </aside>
          )}

          <dl className="detail__facts">
            {details.map(([label, value]) => (
              <div key={label} className="detail__fact">
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </article>

      {lightboxOpen && artwork.image && (
        <Lightbox src={artwork.image.largeUrl} alt={altText(artwork)} onClose={closeLightbox} />
      )}
    </div>
  )
}
