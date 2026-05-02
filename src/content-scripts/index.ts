import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { setupNaiveUI } from './plugins/naive-ui'
import '@unocss/reset/tailwind.css'
import 'uno.css'
import './styles/main.css'

// 创建应用容器
function createAppContainer() {
  const container = document.createElement('div')
  container.id = 'bilibili-optimizer-app'
  container.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 9999;
    pointer-events: none;
  `
  document.body.appendChild(container)
  return container
}

// 初始化应用
async function initApp() {
  // 等待页面加载
  if (document.readyState === 'loading') {
    await new Promise(resolve => {
      document.addEventListener('DOMContentLoaded', resolve)
    })
  }
  
  // 创建容器并挂载应用
  const container = createAppContainer()
  const app = createApp(App)
  const pinia = createPinia()
  
  // 配置 Pinia
  app.use(pinia)
  
  // 配置 Naive UI
  setupNaiveUI(app)
  
  // 挂载应用
  app.mount(container)
  
  console.log('Bilibili 优化插件已加载')
}

// 启动应用
initApp().catch(console.error)
