import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Provider } from 'react-redux'
import { RouterProvider } from 'react-router-dom'
import '@fontsource-variable/inter'
import '@fontsource-variable/fraunces'
import './index.css'
import { store } from './app/store'
import { router } from './router'
import { FAVORITES_KEY, favoritesSynced, loadFavorites } from './features/favorites/favoritesSlice'

// Keep favorites in step across open tabs.
window.addEventListener('storage', (event) => {
  if (event.key === FAVORITES_KEY) store.dispatch(favoritesSynced(loadFavorites()))
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
)
