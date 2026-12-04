import { useCallback, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useGetArtworkQuery } from '../services/articApi'
import { altText, htmlToParagraphs, imageUrl } from '../lib/artwork'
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

  if (isLoading || !artwork) {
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

  const paragraphs = htmlToParagraphs(artwork.description)
  if (!paragraphs.length && artwork.short_description) paragraphs.push(artwork.short_description)

  const largeWidth = artwork.is_public_domain ? 1686 : 843
  // The image's real shape (the grid clamps extreme ratios; here we show it whole).
  const { width: w, height: h } = artwork.thumbnail ?? {}
  const ratio = w && h ? w / h : null
  const details = [
    ['Artist', artwork.artist_display],
    ['Date', artwork.date_display],
    ['Medium', artwork.medium_display],
    ['Dimensions', artwork.dimensions],
    ['Place of origin', artwork.place_of_origin],
    ['Style', artwork.style_title],
    ['Department', artwork.department_title],
    ['Credit line', artwork.credit_line],
    ['Reference number', artwork.main_reference_number],
  ].filter(([, value]) => value)

  return (
    <div className="container page-pad">
      <title>{`${artwork.title} · Gallery Explorer`}</title>
      <BackLink />

      <article className="detail">
        <div className="detail__media">
          {artwork.image_id ? (
            <button
              type="button"
              className="detail__frame"
              style={{
                aspectRatio: ratio ?? 'auto',
                '--ratio': ratio ?? 1,
                backgroundImage: artwork.thumbnail?.lqip ? `url(${artwork.thumbnail.lqip})` : undefined,
              }}
              onClick={() => setLightboxOpen(true)}
              aria-label="View larger image"
            >
              <img
                src={imageUrl(artwork.image_id, 843)}
                srcSet={
                  artwork.is_public_domain
                    ? `${imageUrl(artwork.image_id, 843)} 843w, ${imageUrl(artwork.image_id, 1686)} 1686w`
                    : undefined
                }
                sizes="(max-width: 900px) 100vw, 60vw"
                alt={altText(artwork)}
              />
              <span className="detail__zoom">
                <ExpandIcon /> View larger
              </span>
            </button>
          ) : (
            <div className="detail__frame detail__frame--empty">No image available</div>
          )}
          {!artwork.is_public_domain && (
            <p className="detail__rights">This work may be under copyright, so a smaller image is shown.</p>
          )}
        </div>

        <div className="detail__info">
          {artwork.artwork_type_title && <p className="eyebrow">{artwork.artwork_type_title}</p>}
          <h1 className="detail__title">{artwork.title}</h1>
          {artwork.artist_title && <p className="detail__artist">{artwork.artist_title}</p>}

          <div className="detail__actions">
            <FavoriteButton artwork={artwork} variant="full" />
            <a
              className="button button--ghost"
              href={`https://www.artic.edu/artworks/${artwork.id}`}
              target="_blank"
              rel="noreferrer"
            >
              View on artic.edu <ExternalIcon width={16} height={16} />
            </a>
          </div>

          {paragraphs.length > 0 && (
            <div className="detail__description">
              {paragraphs.map((text, i) => (
                <p key={i}>{text}</p>
              ))}
            </div>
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

      {lightboxOpen && (
        <Lightbox src={imageUrl(artwork.image_id, largeWidth)} alt={altText(artwork)} onClose={closeLightbox} />
      )}
    </div>
  )
}
