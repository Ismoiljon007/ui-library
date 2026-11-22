import { ref, toValue, watch, type MaybeRefOrGetter, type Ref } from 'vue'

export function useHover(options: { isDisabled?: MaybeRefOrGetter<boolean> } = {}): {
  isHovered: Readonly<Ref<boolean>>
  hoverProps: { onPointerenter(e: PointerEvent): void; onPointerleave(e: PointerEvent): void }
} {
  const isHovered = ref(false)
  watch(
    () => toValue(options.isDisabled),
    (disabled) => {
      if (disabled) isHovered.value = false
    },
  )
  return {
    isHovered,
    hoverProps: {
      onPointerenter: (e) => {
        if (toValue(options.isDisabled) || e.pointerType !== 'mouse') return
        isHovered.value = true
      },
      onPointerleave: (e) => {
        if (e.pointerType !== 'mouse') return
        isHovered.value = false
      },
    },
  }
}
