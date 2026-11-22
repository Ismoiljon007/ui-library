<script setup lang="ts">
import { buttonVariants } from '@heroui-vue/styles'
import { Primitive, type PrimitiveProps } from 'reka-ui'
import { computed, mergeProps } from 'vue'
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
const needsRole = computed(() => !props.asChild && tag.value !== 'button' && tag.value !== 'a')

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

function onClick(event: MouseEvent) {
  if (inactive.value) {
    event.preventDefault()
    return
  }
  emit('click', event)
}

function onKeydown(event: KeyboardEvent) {
  if (!needsRole.value || inactive.value) return
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    ;(event.currentTarget as HTMLElement).click()
  }
}

const bound = computed(() =>
  mergeProps(pressProps, hoverProps, focusProps, { onClick, onKeydown }),
)
</script>

<template>
  <Primitive
    v-bind="bound"
    :as="as ?? 'button'"
    :as-child="asChild"
    data-slot="button"
    :class="className"
    :type="isNativeButton ? (pending && type === 'submit' ? 'button' : (type ?? 'button')) : undefined"
    :disabled="isNativeButton && disabled ? true : undefined"
    :aria-disabled="inactive && !(isNativeButton && disabled) ? 'true' : undefined"
    :role="needsRole ? 'button' : undefined"
    :tabindex="needsRole ? 0 : undefined"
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
