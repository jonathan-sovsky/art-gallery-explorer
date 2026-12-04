import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'

// The Art Institute of Chicago API is free and needs no key. It asks clients to
// identify themselves with this header (browsers can't change User-Agent).
const CLIENT_NAME = 'art-gallery-explorer (portfolio project)'

export const PAGE_SIZE = 30
// Elasticsearch behind the API won't page past the first 10,000 results.
export const MAX_RESULTS = 10000

const LIST_FIELDS = [
  'id',
  'title',
  'artist_title',
  'date_display',
  'image_id',
  'thumbnail',
  'artwork_type_title',
].join(',')

const DETAIL_FIELDS = [
  'id',
  'title',
  'artist_display',
  'artist_title',
  'date_display',
  'medium_display',
  'dimensions',
  'place_of_origin',
  'department_title',
  'credit_line',
  'main_reference_number',
  'description',
  'short_description',
  'image_id',
  'thumbnail',
  'artwork_type_title',
  'style_title',
  'is_public_domain',
].join(',')

// Date filter presets, matched against each artwork's date_start year.
export const ERAS = [
  { id: 'any', label: 'Any period' },
  { id: 'ancient', label: 'Before 500 CE', from: -10000, to: 499 },
  { id: 'medieval', label: '500 – 1399', from: 500, to: 1399 },
  { id: 'early-modern', label: '1400 – 1699', from: 1400, to: 1699 },
  { id: '1700s', label: '1700s', from: 1700, to: 1799 },
  { id: '1800s', label: '1800s', from: 1800, to: 1899 },
  { id: 'early-1900s', label: '1900 – 1945', from: 1900, to: 1945 },
  { id: 'contemporary', label: '1946 – today', from: 1946 },
]

export const isDefaultSearch = ({ q, typeId, era }) =>
  !q.trim() && !typeId && (!era || era === 'any')

// Builds the API's Elasticsearch-style query string, e.g.
// query[bool][filter][0][term][artwork_type_id]=1
export function buildSearchParams({ q, typeId, era }, page) {
  const params = new URLSearchParams()
  const filters = [{ exists: { field: 'image_id' } }]

  if (typeId) filters.push({ term: { artwork_type_id: typeId } })

  const range = ERAS.find((e) => e.id === era)
  if (range && (range.from !== undefined || range.to !== undefined)) {
    const bounds = {}
    if (range.from !== undefined) bounds.gte = range.from
    if (range.to !== undefined) bounds.lte = range.to
    filters.push({ range: { date_start: bounds } })
  }

  // With no search or filters, show the museum's featured highlights.
  if (isDefaultSearch({ q, typeId, era })) {
    filters.push({ term: { is_boosted: true } })
  }

  filters.forEach((filter, i) => {
    const [kind, body] = Object.entries(filter)[0]
    for (const [field, value] of Object.entries(body)) {
      if (typeof value === 'object') {
        for (const [op, v] of Object.entries(value)) {
          params.set(`query[bool][filter][${i}][${kind}][${field}][${op}]`, v)
        }
      } else {
        params.set(`query[bool][filter][${i}][${kind}][${field}]`, value)
      }
    }
  })

  if (q.trim()) params.set('q', q.trim())
  params.set('fields', LIST_FIELDS)
  params.set('limit', PAGE_SIZE)
  params.set('page', page)
  return params.toString()
}

export const articApi = createApi({
  reducerPath: 'articApi',
  baseQuery: fetchBaseQuery({
    baseUrl: 'https://api.artic.edu/api/v1/',
    prepareHeaders: (headers) => {
      headers.set('AIC-User-Agent', CLIENT_NAME)
      return headers
    },
  }),
  endpoints: (build) => ({
    searchArtworks: build.infiniteQuery({
      infiniteQueryOptions: {
        initialPageParam: 1,
        getNextPageParam: (lastPage, _allPages, lastPageParam) => {
          const next = lastPageParam + 1
          if (next > lastPage.pagination.total_pages) return undefined
          if (next * PAGE_SIZE > MAX_RESULTS) return undefined
          return next
        },
      },
      query: ({ queryArg, pageParam }) =>
        `artworks/search?${buildSearchParams(queryArg, pageParam)}`,
      // Keep results around while someone looks at an artwork, so "back"
      // returns to the same scroll position instead of refetching page 1.
      keepUnusedDataFor: 600,
    }),
    getArtwork: build.query({
      query: (id) => `artworks/${id}?fields=${DETAIL_FIELDS}`,
      transformResponse: (response) => response.data,
    }),
    getArtworkTypes: build.query({
      query: () => 'artwork-types?limit=100&fields=id,title',
      transformResponse: (response) =>
        [...response.data].sort((a, b) => a.title.localeCompare(b.title)),
      keepUnusedDataFor: 3600,
    }),
  }),
})

export const {
  useSearchArtworksInfiniteQuery,
  useGetArtworkQuery,
  useGetArtworkTypesQuery,
} = articApi
