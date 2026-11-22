import { createApp } from 'vue'
import App from './App.vue'
import './main.css'

if (new URLSearchParams(location.search).get('theme') === 'dark') {
  document.documentElement.classList.add('dark')
}

createApp(App).mount('#app')
