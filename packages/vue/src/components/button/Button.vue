<script setup lang="ts">
import { buttonVariants } from '@ismoiljon007/styles'
import { Primitive, type PrimitiveProps } from 'reka-ui'
import {
  computed,
  mergeProps,
  onBeforeUnmount,
  onMounted,
  onUpdated,
  useTemplateRef,
  type ComponentPublicInstance,
} from 'vue'
import { dataAttr, useFocusRing, useHover, usePress } from '../../core'

export interface ButtonProps extends PrimitiveProps {
  variant?: 'primary' | 'secondary' | 'tertiary' | 'danger' | 'danger-soft' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  fullWidth?: boolean
  iconOnly?: boolean
  disabled?: boolean
  pending?: boolean
  type?: 'button' | 'submit' | 'reset'
}

const props = withDefaults(defineProps<ButtonProps>(), {
  as: undefined,
  variant: undefined,
  size: undefined,
  type: undefined,
  fullWidth: false,
  iconOnly: false,
  disabled: false,
  pending: false,
})

const emit = defineEmits<{ click: [event: MouseEvent] }>()

const inactive = computed(() => props.disabled || props.pending)
const tag = computed(() => props.as ?? 'button')
const isNativeButton = computed(() => !props.asChild && tag.value === 'button')
// Only plain non-interactive tags get button semantics. A component `as` (RouterLink, NuxtLink)
// owns its element and semantics: a link must stay a link.
const needsRole = computed(
  () => !props.asChild && typeof tag.value === 'string' && tag.value !== 'button' && tag.value !== 'a',
)

const { isPressed, pressProps } = usePress({ isDisabled: inactive })
const { isHovered, hoverProps } = useHover({ isDisabled: inactive })
const { isFocused, isFocusVisible, focusProps } = useFocusRing()

const className = computed(() =>
  buttonVariants({
    variant: props.variant,
    size: props.size,
    fullWidth: props.fullWidth,
    isIconOnly: props.iconOnly,
  }),
)

// Capture phase: runs before any child handler (e.g. RouterLink navigate) under asChild.
// Registered natively, not as a Vue handler: with two Vue handlers for `click` on one element,
// Vue's invoker skips a click stamped in the same millisecond as mount in the second one
// (Button's @click, or the asChild child's own handler). Client-only, so SSR-safe.
function gateClick(event: Event) {
  if (!inactive.value) return
  event.preventDefault()
  event.stopPropagation()
  event.stopImmediatePropagation()
}

const root = useTemplateRef<ComponentPublicInstance>('root')
let gated: Element | undefined
// Re-run after updates: `as` / `asChild` changes can swap the rendered element.
function syncClickGate() {
  const el: unknown = root.value?.$el
  const next = el instanceof Element ? el : undefined
  if (next === gated) return
  gated?.removeEventListener('click', gateClick, true)
  next?.addEventListener('click', gateClick, true)
  gated = next
}
onMounted(syncClickGate)
onUpdated(syncClickGate)
onBeforeUnmount(() => {
  gated?.removeEventListener('click', gateClick, true)
  gated = undefined
})

function onClick(event: MouseEvent) {
  if (inactive.value) {
    event.preventDefault()
    return
  }
  emit('click', event)
}

// role="button" fallback: Enter activates on keydown, Space on keyup; no repeat.
function onKeydown(event: KeyboardEvent) {
  if (!needsRole.value || inactive.value || event.repeat) return
  if (event.key === 'Enter') {
    event.preventDefault()
    ;(event.currentTarget as HTMLElement).click()
  } else if (event.key === ' ') {
    event.preventDefault()
  }
}

function onKeyup(event: KeyboardEvent) {
  if (!needsRole.value || inactive.value || event.key !== ' ') return
  ;(event.currentTarget as HTMLElement).click()
}

const bound = computed(() =>
  mergeProps(pressProps, hoverProps, focusProps, { onClick, onKeydown, onKeyup }),
)
</script>

<template>
  <Primitive
    ref="root"
    v-bind="bound"
    :as="as ?? 'button'"
    :as-child="asChild"
    data-slot="button"
    :class="className"
    :type="isNativeButton ? (pending && type === 'submit' ? 'button' : (type ?? 'button')) : undefined"
    :disabled="isNativeButton && disabled ? true : undefined"
    :aria-disabled="inactive && !(isNativeButton && disabled) ? 'true' : undefined"
    :role="needsRole ? 'button' : undefined"
    :tabindex="(isNativeButton && !disabled) || needsRole ? 0 : undefined"
    :data-pressed="dataAttr(isPressed)"
    :data-hovered="dataAttr(isHovered)"
    :data-focused="dataAttr(isFocused)"
    :data-focus-visible="dataAttr(isFocusVisible)"
    :data-disabled="dataAttr(disabled)"
    :data-pending="dataAttr(pending)"
  >
    <slot />
  </Primitive>
</template>
