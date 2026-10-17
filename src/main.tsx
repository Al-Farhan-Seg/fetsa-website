import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import { App } from '@/App'
import { ScrollProvider } from '@/components/motion/ScrollProvider'
import { devTools } from '@/lib/dev'
import '@/styles/globals.css'

const container = document.getElementById('root')
if (!container) throw new Error('Missing #root element')

// Dev tools only (the dev server, or a throwaway `--mode device` build). The leak probe wraps
// addEventListener, so it must exist before anything mounts; the FPS meter is opt-in with ?fps.
if (devTools) {
  const { installProbe } = await import('@/lib/probe')
  installProbe()
  if (new URLSearchParams(location.search).has('fps')) {
    const { mountFpsMeter } = await import('@/lib/fps-meter')
    mountFpsMeter()
  }
}

createRoot(container).render(
  <StrictMode>
    <BrowserRouter>
      <ScrollProvider>
        <App />
      </ScrollProvider>
    </BrowserRouter>
  </StrictMode>,
)
