<script setup lang="ts">
import { useHeroConfig } from '@ismoiljon007/vue'

const { messages } = useHeroConfig()

onMounted(() => {
  document.documentElement.dataset.hydrated = 'true'
})
</script>

<template>
  <div>
    <Button>Hello</Button>
    <p id="close">{{ messages.close }}</p>
  </div>
</template>
