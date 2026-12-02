import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/styles/base.css'
import { App } from '@/app/App'
import { reloadForFreshChunks } from '@/lib/load-failure'

// A chunk's preload failed, most often because a deploy replaced it under an open tab.
window.addEventListener('vite:preloadError', (event) => {
  if (reloadForFreshChunks()) event.preventDefault()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
