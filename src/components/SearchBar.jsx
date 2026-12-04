import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { queryChanged, selectFilters } from '../features/filters/filtersSlice'
import { CloseIcon, SearchIcon } from './Icons'

const DEBOUNCE_MS = 400

export default function SearchBar() {
  const dispatch = useDispatch()
  const { q } = useSelector(selectFilters)
  const [text, setText] = useState(q)
  const [lastQ, setLastQ] = useState(q)

  // Follow outside changes, such as "Reset filters".
  if (q !== lastQ) {
    setLastQ(q)
    setText(q)
  }

  // Search as you type, after a short pause.
  useEffect(() => {
    if (text === q) return undefined
    const timer = setTimeout(() => dispatch(queryChanged(text)), DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [text, q, dispatch])

  const handleSubmit = (event) => {
    event.preventDefault()
    dispatch(queryChanged(text))
  }

  return (
    <form className="search" role="search" onSubmit={handleSubmit}>
      <label htmlFor="search-input" className="visually-hidden">
        Search the collection
      </label>
      <SearchIcon className="search__icon" />
      <input
        id="search-input"
        className="search__input"
        type="search"
        placeholder="Search artists, titles, places, subjects…"
        value={text}
        onChange={(event) => setText(event.target.value)}
        autoComplete="off"
        maxLength={200}
      />
      {text && (
        <button
          type="button"
          className="search__clear"
          aria-label="Clear search"
          onClick={() => {
            setText('')
            dispatch(queryChanged(''))
          }}
        >
          <CloseIcon />
        </button>
      )}
    </form>
  )
}
