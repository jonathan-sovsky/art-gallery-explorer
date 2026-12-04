// Adapters: turn the museum API's records into the small shape the app uses.
// Components only ever see these objects, so swapping data sources means
// changing this file and the API service, nothing else.

// "Claude Monet (French, 1840–1926)" -> "Claude Monet"
const shortName = (description = '') => description.replace(/\s*\(.*\)\s*$/s, '').trim()

function toImage(images) {
  const web = images?.web
  if (!web?.url) return null
  return {
    url: web.url,
    width: Number(web.width) || null,
    height: Number(web.height) || null,
    largeUrl: images.print?.url || web.url,
  }
}

export function toArtwork(record) {
  const creators = record.creators ?? []
  return {
    id: record.id,
    title: record.title || 'Untitled',
    artist: creators.map((c) => shortName(c.description)).filter(Boolean).join(', ') || null,
    date: record.creation_date || null,
    type: record.type || null,
    image: toImage(record.images),
  }
}

export function toArtworkDetail(record) {
  return {
    ...toArtwork(record),
    artistDisplay: (record.creators ?? []).map((c) => c.description).filter(Boolean).join('\n') || null,
    culture: (record.culture ?? []).join('\n') || null,
    technique: record.technique || null,
    measurements: record.measurements || null,
    department: record.department || null,
    creditLine: record.creditline || null,
    accessionNumber: record.accession_number || null,
    location: record.current_location || null,
    description: record.description || null,
    didYouKnow: record.did_you_know || null,
    url: record.url || null,
    license: record.share_license_status || null,
  }
}

// Width ÷ height. The grid clamps extreme ratios so very tall or wide works
// don't break a row; the detail page shows the real shape.
export function aspectRatio(artwork, { clamp = true } = {}) {
  const { width, height } = artwork.image ?? {}
  if (!width || !height) return clamp ? 1 : null
  const ratio = width / height
  return clamp ? Math.min(Math.max(ratio, 0.5), 2.4) : ratio
}

export const altText = (artwork) => `${artwork.title}${artwork.artist ? `, by ${artwork.artist}` : ''}`

// Descriptions can contain HTML. Parse them as inert text paragraphs instead of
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
