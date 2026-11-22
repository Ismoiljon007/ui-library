import type { ComponentType } from 'react'
import { ButtonPage } from './pages/ButtonPage'

const pages: Record<string, ComponentType> = { button: ButtonPage }
const c = new URLSearchParams(location.search).get('c') ?? ''
const Page = pages[c] ?? ButtonPage

export function App() {
  return <Page />
}
