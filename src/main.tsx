import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Depois de um deploy, uma aba aberta pode pedir um arquivo de página que não existe mais.
// Recarregar busca a versão nova; o intervalo evita recarregar sem parar se o erro for outro.
window.addEventListener('vite:preloadError', (event) => {
  const lastReload = Number(sessionStorage.getItem('mimo-meu:reload') ?? 0)
  if (Date.now() - lastReload < 10_000) return
  event.preventDefault()
  sessionStorage.setItem('mimo-meu:reload', String(Date.now()))
  window.location.reload()
})

const rootElement = document.getElementById('root')

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <App />
    </StrictMode>
  )
}
