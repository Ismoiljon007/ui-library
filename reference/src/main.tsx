import { createRoot } from 'react-dom/client'
import { App } from './App'
import './main.css'

if (new URLSearchParams(location.search).get('theme') === 'dark') {
  document.documentElement.classList.add('dark')
}

createRoot(document.getElementById('app')!).render(<App />)
