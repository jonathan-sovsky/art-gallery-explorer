import { useCallback, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { filtersReset, selectFilters } from '../features/filters/filtersSlice'
import { isDefaultSearch, useSearchArtworksInfiniteQuery } from '../services/museumApi'
import SearchBar from '../components/SearchBar'
import FilterBar from '../components/FilterBar'
import ArtworkGrid, { GridSkeleton } from '../components/ArtworkGrid'
import InfiniteLoader from '../components/InfiniteLoader'

const numberFormat = new Intl.NumberFormat('en-US')

export default function GalleryPage() {
  const dispatch = useDispatch()
  const filters = useSelector(selectFilters)
  const {
    data,
    isLoading,
    isFetching,
    isFetchingNextPage,
    isError,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useSearchArtworksInfiniteQuery(filters)

  // Flatten the pages and drop any artwork the API repeats across pages.
  const artworks = useMemo(() => {
    const seen = new Set()
    return (data?.pages ?? [])
      .flatMap((page) => page.artworks)
      .filter((artwork) => !seen.has(artwork.id) && seen.add(artwork.id))
  }, [data])

  const total = data?.pages[0]?.total ?? 0
  const isDefault = isDefaultSearch(filters)
  const isRefreshing = isFetching && !isFetchingNextPage && !isLoading

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetching) fetchNextPage()
  }, [hasNextPage, isFetching, fetchNextPage])

  let summary = ''
  if (data && !isRefreshing) {
    if (isDefault) summary = `${numberFormat.format(total)} highlights chosen by the museum`
    else if (filters.q.trim())
      summary = `${numberFormat.format(total)} ${total === 1 ? 'artwork' : 'artworks'} for “${filters.q.trim()}”`
    else summary = `${numberFormat.format(total)} ${total === 1 ? 'artwork' : 'artworks'}`
  }

  return (
    <>
      <title>Gallery Explorer · Cleveland Museum of Art collection</title>
      <section className="hero container">
        <p className="eyebrow">Open access collection</p>
        <h1 className="hero__title">Wander the Cleveland Museum of Art</h1>
        <p className="hero__lede">
          Search more than 40,000 paintings, photographs, prints and objects, all free to use. Save the ones you love.
        </p>
      </section>

      <div className="toolbar">
        <div className="container toolbar__inner">
          <SearchBar />
          <FilterBar />
        </div>
      </div>

      <section className="container results" aria-live="polite" aria-busy={isFetching}>
        <p className="results__summary">{summary || (isError ? '' : 'Loading…')}</p>

        {isLoading && <GridSkeleton />}

        {isError && !artworks.length && (
          <div className="notice">
            <p>We couldn’t reach the museum’s collection just now.</p>
            <button type="button" className="button" onClick={() => refetch()}>
              Try again
            </button>
          </div>
        )}

        {data && !isRefreshing && total === 0 && (
          <div className="notice">
            <p>No artworks with images match that search.</p>
            <button type="button" className="button" onClick={() => dispatch(filtersReset())}>
              Clear search and filters
            </button>
          </div>
        )}

        {artworks.length > 0 && (
          <div className={isRefreshing ? 'is-stale' : undefined}>
            <ArtworkGrid artworks={artworks} />
          </div>
        )}

        {isError && artworks.length > 0 && (
          <div className="notice notice--inline">
            <p>Couldn’t load more artworks.</p>
            <button type="button" className="button button--ghost" onClick={() => fetchNextPage()}>
              Retry
            </button>
          </div>
        )}

        {!isError && !isRefreshing && (
          <InfiniteLoader hasMore={hasNextPage} isLoading={isFetchingNextPage} onLoadMore={loadMore} />
        )}

        {data && !hasNextPage && artworks.length > 0 && !isRefreshing && (
          <p className="results__end">
            You’ve seen everything here.
          </p>
        )}
      </section>
    </>
  )
}
