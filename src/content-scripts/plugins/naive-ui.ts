import type { App } from 'vue'
import {
  createDiscreteApi,
  darkTheme,
  lightTheme
} from 'naive-ui'

let discreteApi: any = null

export function setupNaiveUI(app: App) {
  discreteApi = createDiscreteApi(
    ['message', 'dialog', 'notification', 'loadingBar', 'modal']
  )
  
  app.provide('discreteApi', discreteApi)
  
  return discreteApi
}

export function getDiscreteApi() {
  return discreteApi
}
