import { ref, type Ref } from 'vue'

export function useFocusWithin(): {
  isFocusWithin: Readonly<Ref<boolean>>
  focusWithinProps: { onFocusin(e: FocusEvent): void; onFocusout(e: FocusEvent): void }
} {
  const isFocusWithin = ref(false)
  return {
    isFocusWithin,
    focusWithinProps: {
      onFocusin: () => {
        isFocusWithin.value = true
      },
      onFocusout: (e) => {
        const current = e.currentTarget as Node | null
        const next = e.relatedTarget as Node | null
        if (current && next && current.contains(next)) return
        isFocusWithin.value = false
      },
    },
  }
}
