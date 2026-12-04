import { useEffect, useRef } from 'react'

// Loads the next page when the sentinel scrolls near the viewport. The button is
// a fallback for keyboard users and browsers without IntersectionObserver.
export default function InfiniteLoader({ hasMore, isLoading, onLoadMore }) {
  const sentinelRef = useRef(null)

  useEffect(() => {
    const node = sentinelRef.current
    if (!node || !hasMore || isLoading || !('IntersectionObserver' in window)) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) onLoadMore()
      },
      { rootMargin: '800px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [hasMore, isLoading, onLoadMore])

  if (!hasMore) return null

  return (
    <div ref={sentinelRef} className="loader">
      <button type="button" className="button button--ghost" onClick={onLoadMore} disabled={isLoading}>
        {isLoading ? 'Loading…' : 'Load more'}
      </button>
    </div>
  )
}
