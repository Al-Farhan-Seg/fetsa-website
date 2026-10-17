import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import { App } from '@/App'
import { ScrollProvider } from '@/components/motion/ScrollProvider'
import '@/styles/globals.css'

const container = document.getElementById('root')
if (!container) throw new Error('Missing #root element')

// Dev only: the leak probe wraps addEventListener, so it must exist before anything mounts.
if (import.meta.env.DEV) {
  const { installProbe } = await import('@/lib/probe')
  installProbe()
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
