/** Returns `'true'` when on, `undefined` when off so Vue omits the attribute. */
export function dataAttr(value: boolean | null | undefined): 'true' | undefined {
  return value ? 'true' : undefined
}
