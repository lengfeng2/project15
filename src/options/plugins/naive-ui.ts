import type { App } from 'vue'
import {
  createDiscreteApi,
  darkTheme,
  lightTheme,
  ConfigProviderProps
} from 'naive-ui'
import { useThemeStore } from '@/stores/theme'

// 离散 API 配置
let discreteApi: ReturnType<typeof createDiscreteApi> | null = null

export function setupNaiveUI(app: App) {
  const themeStore = useThemeStore()
  
  // 配置全局主题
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
  
  // 创建离散 API
  discreteApi = createDiscreteApi(
    ['message', 'dialog', 'notification', 'loadingBar'],
    { configProviderProps }
  )
  
  // 提供给应用
  app.provide('discreteApi', discreteApi)
  
  return discreteApi
}

export function getDiscreteApi() {
  return discreteApi
}
