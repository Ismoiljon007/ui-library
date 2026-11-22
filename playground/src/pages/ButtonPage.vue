<script setup lang="ts">
import { Button } from '@ismoiljon007/vue'
</script>

<template>
  <div>
    <section data-example="button-primary" class="example"><Button>Primary</Button></section>
    <section data-example="button-secondary" class="example"><Button variant="secondary">Secondary</Button></section>
    <section data-example="button-tertiary" class="example"><Button variant="tertiary">Tertiary</Button></section>
    <section data-example="button-danger" class="example"><Button variant="danger">Danger</Button></section>
    <section data-example="button-danger-soft" class="example"><Button variant="danger-soft">Danger soft</Button></section>
    <section data-example="button-ghost" class="example"><Button variant="ghost">Ghost</Button></section>
    <section data-example="button-outline" class="example"><Button variant="outline">Outline</Button></section>
    <section data-example="button-sm" class="example"><Button size="sm">Small</Button></section>
    <section data-example="button-lg" class="example"><Button size="lg">Large</Button></section>
    <section data-example="button-icon-only" class="example">
      <Button icon-only aria-label="Settings">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
      </Button>
    </section>
    <section data-example="button-full-width" class="example example--wide"><Button full-width>Full width</Button></section>
    <section data-example="button-disabled" class="example"><Button disabled>Disabled</Button></section>
    <section data-example="button-pending" class="example"><Button pending>Saving</Button></section>
  </div>
</template>
