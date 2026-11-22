import { computed, ref, type Ref } from 'vue'
import { useModality } from './modality'

export function useFocusRing(): {
  isFocused: Readonly<Ref<boolean>>
  isFocusVisible: Readonly<Ref<boolean>>
  focusProps: { onFocus(e: FocusEvent): void; onBlur(e: FocusEvent): void }
} {
  const modality = useModality()
  const isFocused = ref(false)
  const isFocusVisible = computed(() => isFocused.value && modality.value !== 'pointer')
  return {
    isFocused,
    isFocusVisible,
    focusProps: {
      onFocus: () => {
        isFocused.value = true
      },
      onBlur: () => {
        isFocused.value = false
      },
    },
  }
}
