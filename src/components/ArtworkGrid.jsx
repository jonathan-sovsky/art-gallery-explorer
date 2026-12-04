import ArtworkCard from './ArtworkCard'

// A justified grid: each card grows in proportion to its aspect ratio, so every
// row keeps the same height and each photo keeps its own shape.
export default function ArtworkGrid({ artworks }) {
  return (
    <div className="grid">
      {artworks.map((artwork) => (
        <ArtworkCard key={artwork.id} artwork={artwork} />
      ))}
    </div>
  )
}

export function GridSkeleton({ count = 12 }) {
  const ratios = [1.4, 0.8, 1, 1.25, 0.75, 1.5, 0.9, 1.2, 1, 0.7, 1.33, 1.1]
  return (
    <div className="grid" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const ratio = ratios[i % ratios.length]
        return (
          <div
            key={i}
            className="card card--skeleton"
            style={{ flexGrow: ratio * 100, flexBasis: `calc(${ratio} * var(--row-height))` }}
          >
            <div className="card__frame" style={{ aspectRatio: ratio }} />
          </div>
        )
      })}
    </div>
  )
}
