import type { ComponentType } from 'react'
import { ButtonPage } from './pages/ButtonPage'

const pages: Record<string, ComponentType> = { button: ButtonPage }
const c = new URLSearchParams(location.search).get('c') ?? ''
const Page = (Object.hasOwn(pages, c) ? pages[c] : undefined) ?? ButtonPage

export function App() {
  return <Page />
}
