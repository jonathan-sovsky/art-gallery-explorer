import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  q: '',
  type: '',
  era: 'any',
}

const filtersSlice = createSlice({
  name: 'filters',
  initialState,
  reducers: {
    queryChanged(state, action) {
      state.q = action.payload
    },
    typeChanged(state, action) {
      state.type = action.payload
    },
    eraChanged(state, action) {
      state.era = action.payload
    },
    filtersReset() {
      return initialState
    },
  },
})

export const { queryChanged, typeChanged, eraChanged, filtersReset } = filtersSlice.actions

export const selectFilters = (state) => state.filters

export default filtersSlice.reducer
