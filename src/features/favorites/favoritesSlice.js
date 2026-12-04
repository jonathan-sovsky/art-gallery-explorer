import { createSlice } from '@reduxjs/toolkit'

export const FAVORITES_KEY = 'art-gallery-explorer:favorites'

export function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY))
    return Array.isArray(saved) ? saved : []
  } catch {
    return []
  }
}

export function saveFavorites(items) {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(items))
  } catch {
    // Storage can be full or blocked (private mode); favorites still work this session.
  }
}

// Keep just what the grid needs, so the favorites page renders without any API calls.
const toFavorite = (artwork) => ({
  id: artwork.id,
  title: artwork.title,
  artist_title: artwork.artist_title ?? null,
  date_display: artwork.date_display ?? null,
  image_id: artwork.image_id,
  thumbnail: artwork.thumbnail ?? null,
  artwork_type_title: artwork.artwork_type_title ?? null,
  savedAt: Date.now(),
})

const favoritesSlice = createSlice({
  name: 'favorites',
  initialState: { items: loadFavorites() },
  reducers: {
    favoriteToggled(state, action) {
      const artwork = action.payload
      const index = state.items.findIndex((item) => item.id === artwork.id)
      if (index >= 0) {
        state.items.splice(index, 1)
      } else {
        state.items.unshift(toFavorite(artwork))
      }
    },
    favoritesCleared(state) {
      state.items = []
    },
    // Another browser tab changed localStorage; adopt its list.
    favoritesSynced(state, action) {
      state.items = action.payload
    },
  },
})

export const { favoriteToggled, favoritesCleared, favoritesSynced } = favoritesSlice.actions

export const selectFavorites = (state) => state.favorites.items
export const selectFavoriteCount = (state) => state.favorites.items.length
export const selectIsFavorite = (id) => (state) =>
  state.favorites.items.some((item) => item.id === id)

export default favoritesSlice.reducer
