import { computed, createApp, defineComponent, h, mergeProps, onScopeDispose, ref, toValue, watch } from 'vue'
import './main.css'

// Minimal realistic app: uses the Vue APIs a typical app (and the library core) relies on.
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
    ])
  },
})

createApp(App).mount('#app')
