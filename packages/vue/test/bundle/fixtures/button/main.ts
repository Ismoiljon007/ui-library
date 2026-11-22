import { Button } from '@ismoiljon007/vue'
import { computed, createApp, defineComponent, h, mergeProps, onScopeDispose, ref, toValue, watch } from 'vue'
import './main.css'

// Identical to the baseline app, plus Button.
export const App = defineComponent({
  setup() {
    const count = ref(0)
    const label = computed(() => `Count: ${toValue(count)}`)
    watch(count, (v) => {
      document.title = String(v)
    })
    onScopeDispose(() => {
      document.title = ''
    })
    return () => h('div', mergeProps({ class: 'app' }, { id: 'root' }), [
      h('span', label.value),
      h('i', { onClick: () => count.value++ }, '+'),
      h(Button, null, () => 'Hi'),
    ])
  },
})

createApp(App).mount('#app')
