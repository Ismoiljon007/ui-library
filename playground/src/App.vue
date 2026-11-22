<script setup lang="ts">
import type { Component } from 'vue'
import ButtonPage from './pages/ButtonPage.vue'

const pages: Record<string, Component> = { button: ButtonPage }
const c = new URLSearchParams(location.search).get('c') ?? ''
const Page = pages[c] ?? ButtonPage
</script>

<template>
  <Page />
</template>
