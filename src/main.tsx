import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'

import './styles/tokens.css'
import './styles/base.css'
import './styles/layout.css'
import './styles/sections.css'
import './styles/board.css'
import './styles/flow.css'
import './styles/mech.css'
import './styles/encounter.css'
import './styles/hero-app.css'
import './styles/motion.css'
import './styles/cursor.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
