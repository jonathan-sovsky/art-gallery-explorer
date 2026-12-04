import { useDispatch, useSelector } from 'react-redux'
import {
  eraChanged,
  filtersReset,
  selectFilters,
  typeChanged,
} from '../features/filters/filtersSlice'
import { ERAS, isDefaultSearch, useGetArtworkTypesQuery } from '../services/articApi'

export default function FilterBar() {
  const dispatch = useDispatch()
  const filters = useSelector(selectFilters)
  const { data: types = [], isError } = useGetArtworkTypesQuery()

  return (
    <div className="filters">
      <label className="field">
        <span className="field__label">Type</span>
        <select
          className="field__control"
          value={filters.typeId}
          onChange={(event) => dispatch(typeChanged(event.target.value))}
          disabled={isError}
        >
          <option value="">All types</option>
          {types.map((type) => (
            <option key={type.id} value={type.id}>
              {type.title}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field__label">Period</span>
        <select
          className="field__control"
          value={filters.era}
          onChange={(event) => dispatch(eraChanged(event.target.value))}
        >
          {ERAS.map((era) => (
            <option key={era.id} value={era.id}>
              {era.label}
            </option>
          ))}
        </select>
      </label>

      {!isDefaultSearch(filters) && (
        <button type="button" className="text-button" onClick={() => dispatch(filtersReset())}>
          Reset
        </button>
      )}
    </div>
  )
}
