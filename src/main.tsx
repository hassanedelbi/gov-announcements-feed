import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './app'
// Order matters: base tokens first, motion last so its reduced-motion overrides
// win the cascade over the component transitions they disable.
import './index.css'
import './nav.css'
import './components.css'
import './card.css'
import './detail.css'
import './motion.css'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element #root was not found in the document')
}

createRoot(rootElement).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
