import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { setupNaiveUI } from './plugins/naive-ui'
import '@unocss/reset/tailwind.css'
import 'uno.css'
import './styles/main.css'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
setupNaiveUI(app)

app.mount('#app')
