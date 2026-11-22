import { onScopeDispose, ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

/**
 * Drives the visual pressed state only; it never calls or synthesizes `click`.
 * Window listeners exist only while pressed, so nothing runs during SSR.
 */
export function usePress(options: { isDisabled?: MaybeRefOrGetter<boolean> } = {}): {
  isPressed: Readonly<Ref<boolean>>
  pressProps: {
    onPointerdown(e: PointerEvent): void
    onPointerup(e: PointerEvent): void
    onPointercancel(e: PointerEvent): void
    onPointerleave(e: PointerEvent): void
    onKeydown(e: KeyboardEvent): void
    onKeyup(e: KeyboardEvent): void
    onBlur(e: FocusEvent): void
  }
} {
  const isPressed = ref(false)
  let pressKey: string | undefined
  let removeWindowListeners: (() => void) | undefined

  function release() {
    pressKey = undefined
    removeWindowListeners?.()
    removeWindowListeners = undefined
    isPressed.value = false
  }

  function press(pointerType?: string) {
    removeWindowListeners?.()
    const opts = { capture: true }
    window.addEventListener('blur', release)
    const isTouch = pointerType === 'touch'
    if (isTouch) window.addEventListener('scroll', release, opts)
    removeWindowListeners = () => {
      window.removeEventListener('blur', release)
      if (isTouch) window.removeEventListener('scroll', release, opts)
    }
    isPressed.value = true
  }

  const isDisabled = () => !!toValue(options.isDisabled)

  watch(isDisabled, (disabled) => {
    if (disabled) release()
  })
  onScopeDispose(release)

  const isPressKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' '

  return {
    isPressed,
    pressProps: {
      onPointerdown: (e) => {
        if (isDisabled() || e.button !== 0) return
        press(e.pointerType)
      },
      onPointerup: release,
      onPointercancel: release,
      onPointerleave: release,
      onKeydown: (e) => {
        if (isDisabled() || e.repeat || !isPressKey(e)) return
        press()
        pressKey = e.key
      },
      onKeyup: (e) => {
        if (pressKey !== undefined && e.key === pressKey) release()
      },
      // Focus moved away mid keyboard press: the keyup would land elsewhere.
      onBlur: () => {
        if (pressKey !== undefined) release()
      },
    },
  }
}
