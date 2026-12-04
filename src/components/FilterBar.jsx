import { useDispatch, useSelector } from 'react-redux'
import {
  eraChanged,
  filtersReset,
  selectFilters,
  typeChanged,
} from '../features/filters/filtersSlice'
import { ERAS, TYPES, isDefaultSearch } from '../services/museumApi'

export default function FilterBar() {
  const dispatch = useDispatch()
  const filters = useSelector(selectFilters)

  return (
    <div className="filters">
      <label className="field">
        <span className="field__label">Type</span>
        <select
          className="field__control"
          value={filters.type}
          onChange={(event) => dispatch(typeChanged(event.target.value))}
        >
          <option value="">All types</option>
          {TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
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
