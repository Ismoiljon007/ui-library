<script setup lang="ts">
import { useHeroConfig } from '@heroui-vue/vue'

const { messages } = useHeroConfig()
</script>

<template>
  <div>
    <Button>Hello</Button>
    <p id="close">{{ messages.close }}</p>
  </div>
</template>
