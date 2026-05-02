import type { App } from 'vue'
import {
  createDiscreteApi,
  darkTheme,
  lightTheme,
  ConfigProviderProps
} from 'naive-ui'
import { useThemeStore } from '@/stores/theme'

let discreteApi: any = null

export function setupNaiveUI(app: App) {
  const themeStore = useThemeStore()
  
  const configProviderProps: ConfigProviderProps = {
    theme: themeStore.isDark ? darkTheme : lightTheme,
    themeOverrides: {
      common: {
        primaryColor: themeStore.primaryColor,
        primaryColorHover: themeStore.primaryColor,
        primaryColorPressed: themeStore.primaryColor,
        fontFamily: themeStore.fontFamily
      }
    }
  }
  
  discreteApi = createDiscreteApi(
    ['message', 'dialog', 'notification', 'loadingBar', 'modal'],
    { configProviderProps }
  )
  
  app.provide('discreteApi', discreteApi)
  
  return discreteApi
}

export function getDiscreteApi() {
  return discreteApi
}
