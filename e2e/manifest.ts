type State = 'default' | 'hover' | 'pressed' | 'focus'

const all: State[] = ['default', 'hover', 'pressed', 'focus']

export const manifest: Record<string, { id: string; states: State[] }[]> = {
  button: [
    { id: 'button-primary', states: all },
    { id: 'button-secondary', states: all },
    { id: 'button-tertiary', states: all },
    { id: 'button-danger', states: all },
    { id: 'button-danger-soft', states: all },
    { id: 'button-ghost', states: all },
    { id: 'button-outline', states: all },
    { id: 'button-sm', states: all },
    { id: 'button-lg', states: all },
    { id: 'button-icon-only', states: all },
    { id: 'button-full-width', states: all },
    { id: 'button-disabled', states: ['default'] },
    { id: 'button-pending', states: ['default'] },
  ],
}
