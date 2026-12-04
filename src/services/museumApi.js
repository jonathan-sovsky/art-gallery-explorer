import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { toArtwork, toArtworkDetail } from '../lib/artwork'

// The Cleveland Museum of Art Open Access API: free, no key, CC0 data and
// images, and it allows requests from any website (CORS).
// Docs: https://openaccess-api.clevelandart.org/
export const PAGE_SIZE = 30

const LIST_FIELDS = 'id,title,creation_date,creators,type,images'
const DETAIL_FIELDS = [
  'id',
  'title',
  'creation_date',
  'creators',
  'type',
  'images',
  'culture',
  'technique',
  'measurements',
  'department',
  'creditline',
  'accession_number',
  'current_location',
  'description',
  'did_you_know',
  'url',
  'share_license_status',
].join(',')

// Common artwork types in the collection (the API has no endpoint listing them).
export const TYPES = [
  'Painting',
  'Photograph',
  'Print',
  'Drawing',
  'Sculpture',
  'Textile',
  'Ceramic',
  'Metalwork',
  'Glass',
  'Jewelry',
  'Manuscript',
  'Arms and Armor',
  'Coins',
  'Silver',
  'Lacquer',
  'Ivory',
  'Enamel',
]

// Date filter presets (years; negative years are BCE).
export const ERAS = [
  { id: 'any', label: 'Any period' },
  { id: 'ancient', label: 'Before 500 CE', to: 499 },
  { id: 'medieval', label: '500 – 1399', from: 500, to: 1399 },
  { id: 'early-modern', label: '1400 – 1699', from: 1400, to: 1699 },
  { id: '1700s', label: '1700s', from: 1700, to: 1799 },
  { id: '1800s', label: '1800s', from: 1800, to: 1899 },
  { id: 'early-1900s', label: '1900 – 1945', from: 1900, to: 1945 },
  { id: 'contemporary', label: '1946 – today', from: 1946 },
]

export const isDefaultSearch = ({ q, type, era }) => !q.trim() && !type && (!era || era === 'any')

export function buildSearchParams({ q, type, era }, page) {
  const params = new URLSearchParams({ has_image: '1' })
  if (q.trim()) params.set('q', q.trim())
  if (type) params.set('type', type)

  const range = ERAS.find((e) => e.id === era)
  if (range?.from !== undefined) params.set('created_after', range.from)
  if (range?.to !== undefined) params.set('created_before', range.to)

  // With no search or filters, show the museum's own highlights.
  if (isDefaultSearch({ q, type, era })) params.set('highlight', '1')

  params.set('fields', LIST_FIELDS)
  params.set('limit', PAGE_SIZE)
  params.set('skip', (page - 1) * PAGE_SIZE)
  return params.toString()
}

export const museumApi = createApi({
  reducerPath: 'museumApi',
  baseQuery: fetchBaseQuery({ baseUrl: 'https://openaccess-api.clevelandart.org/api/' }),
  endpoints: (build) => ({
    searchArtworks: build.infiniteQuery({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (lastPage, _allPages, lastPageParam) =>
          lastPageParam * PAGE_SIZE < lastPage.total ? lastPageParam + 1 : undefined,
      },
      query: ({ queryArg, pageParam }) => `artworks/?${buildSearchParams(queryArg, pageParam)}`,
      transformResponse: (response) => ({
        total: response.info?.total ?? 0,
        artworks: response.data.map(toArtwork).filter((artwork) => artwork.image),
      }),
      // Keep results around while someone looks at an artwork, so "back"
      // returns to the same scroll position instead of refetching page 1.
      keepUnusedDataFor: 600,
    }),
    getArtwork: build.query({
      // Always ask for specific fields. Besides trimming the response to a third
      // of its size, this matters for CORS: the API's server cache ignores the
      // Origin header, so a bare /artworks/{id} that a script or crawler fetched
      // first is cached without Access-Control-Allow-Origin and browsers reject
      // it. Requests with this exact query string come from browsers, so their
      // cached copies keep the header.
      query: (id) => `artworks/${id}?fields=${DETAIL_FIELDS}`,
      transformResponse: (response) => toArtworkDetail(response.data),
    }),
  }),
})

export const { useSearchArtworksInfiniteQuery, useGetArtworkQuery } = museumApi
