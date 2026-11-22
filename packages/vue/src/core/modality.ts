import { shallowReadonly, shallowRef } from 'vue'

export type Modality = 'keyboard' | 'pointer' | 'virtual'

const modality = shallowRef<Modality | null>(null)
const readonlyModality = shallowReadonly(modality)
let installed = false

const IGNORED_KEYS = new Set(['Meta', 'Control', 'Shift', 'Alt'])

function install() {
  if (installed || typeof document === 'undefined') return
  installed = true
  document.addEventListener(
    'keydown',
    (e) => {
      if (e.metaKey || e.ctrlKey || IGNORED_KEYS.has(e.key)) return
      modality.value = 'keyboard'
    },
    true,
  )
  const pointer = () => {
    modality.value = 'pointer'
  }
  document.addEventListener('pointerdown', pointer, true)
  document.addEventListener('mousedown', pointer, true)
  document.addEventListener(
    'click',
    (e) => {
      if (e.detail === 0) modality.value = 'virtual'
    },
    true,
  )
}

/** Last input modality (shared, global). Installs document listeners lazily on first call in a browser. */
export function useModality(): Readonly<typeof modality> {
  install()
  return readonlyModality
}

export function __resetModalityForTests(): void {
  modality.value = null
}
