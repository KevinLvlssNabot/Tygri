import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { startSync } from './lib/sync'
import '@fontsource-variable/big-shoulders'
import '@fontsource-variable/instrument-sans'
import './styles.css'

startSync()
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
