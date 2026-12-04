import { configureStore, createListenerMiddleware, isAnyOf } from '@reduxjs/toolkit'
import { articApi } from '../services/articApi'
import filtersReducer from '../features/filters/filtersSlice'
import favoritesReducer, {
  favoriteToggled,
  favoritesCleared,
  saveFavorites,
} from '../features/favorites/favoritesSlice'

// Write favorites to localStorage whenever the user changes them.
const persistFavorites = createListenerMiddleware()
persistFavorites.startListening({
  matcher: isAnyOf(favoriteToggled, favoritesCleared),
  effect: (_action, listenerApi) => {
    saveFavorites(listenerApi.getState().favorites.items)
  },
})

export const store = configureStore({
  reducer: {
    [articApi.reducerPath]: articApi.reducer,
    filters: filtersReducer,
    favorites: favoritesReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().prepend(persistFavorites.middleware).concat(articApi.middleware),
})
