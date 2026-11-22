import { Button } from '@heroui-vue/vue'
import { createApp, h } from 'vue'
import './main.css'

createApp({ render: () => h(Button, null, () => 'Hi') }).mount('#app')
