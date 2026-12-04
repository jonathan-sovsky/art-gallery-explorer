const IIIF_BASE = 'https://www.artic.edu/iiif/2'

// The museum's IIIF image server. 843px is its recommended (cached) size;
// 1686px is only available for public-domain works.
export const imageUrl = (imageId, width = 843) =>
  `${IIIF_BASE}/${imageId}/full/${width},/0/default.jpg`

// Width ÷ height, clamped so very tall or wide works don't break the grid.
export function aspectRatio(artwork) {
  const w = artwork.thumbnail?.width
  const h = artwork.thumbnail?.height
  if (!w || !h) return 1
  return Math.min(Math.max(w / h, 0.5), 2.4)
}

export const altText = (artwork) =>
  artwork.thumbnail?.alt_text || `${artwork.title}${artwork.artist_title ? `, by ${artwork.artist_title}` : ''}`

// Descriptions arrive as HTML. Parse them as inert text paragraphs instead of
// injecting markup into the page.
export function htmlToParagraphs(html) {
  if (!html) return []
  const doc = new DOMParser().parseFromString(html, 'text/html')
  const paragraphs = [...doc.body.querySelectorAll('p')]
    .map((p) => p.textContent.trim())
    .filter(Boolean)
  if (paragraphs.length) return paragraphs
  const text = doc.body.textContent.trim()
  return text ? [text] : []
}
