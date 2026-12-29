import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css' // before App so page CSS wins over Tailwind's preflight
import { Ambient } from './components/brand'
import { Toaster } from './components/ui/Toaster'
import App from './App'

function Shell() {
  return (
    <>
      <Ambient />
      <App />
      <Toaster />
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Shell />
  </StrictMode>
)
