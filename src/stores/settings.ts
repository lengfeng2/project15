import { reactive } from 'vue'
import { defineStore } from 'pinia'
import browser from 'webextension-polyfill'

export interface Settings {
  // 主题设置
  theme: 'light' | 'dark' | 'auto'
  primaryColor: string
  fontFamily: string
  displayDensity: 'compact' | 'comfortable' | 'spacious'
  
  // 功能开关
  enableUIRebuild: boolean
  enableCardBeauty: boolean
  enableHeaderOptimization: boolean
  enableSidebar: boolean
  enableRecommendationOptimization: boolean
  enableNotificationDrawer: boolean
  enableCustomBackground: boolean
  enableFastForward: boolean
  
  // 高级设置
  customBackgroundUrl: string
  blockedKeywords: string[]
  autoSkipIntro: boolean
  autoPlayNext: boolean
}

const defaultSettings: Settings = {
  theme: 'light',
  primaryColor: '#00A1D6',
  fontFamily: 'system-ui, -apple-system, sans-serif',
  displayDensity: 'comfortable',
  
  enableUIRebuild: true,
  enableCardBeauty: true,
  enableHeaderOptimization: true,
  enableSidebar: true,
  enableRecommendationOptimization: true,
  enableNotificationDrawer: true,
  enableCustomBackground: false,
  enableFastForward: true,
  
  customBackgroundUrl: '',
  blockedKeywords: [],
  autoSkipIntro: true,
  autoPlayNext: false
}

export const useSettingsStore = defineStore('settings', () => {
  const settings = reactive<Settings>({ ...defaultSettings })
  let isInitialized = false

  async function initializeSettings() {
    if (isInitialized) return
    
    try {
      const savedSettings = await browser.storage.local.get()
      
      // 合并保存的设置到默认设置
      Object.assign(settings, defaultSettings, savedSettings)
      
      // 应用设置到页面
      applySettings()
      
      isInitialized = true
      console.log('设置已初始化')
    } catch (error) {
      console.error('初始化设置失败:', error)
    }
  }

  function applySettings() {
    // 应用字体设置
    document.documentElement.style.setProperty('--bili-font-family', settings.fontFamily)
    
    // 应用显示密度
    document.documentElement.style.setProperty('--bili-density', settings.displayDensity)
    
    // 应用主题色
    document.documentElement.style.setProperty('--bili-primary-color', settings.primaryColor)
  }

  async function updateSettings(partialSettings: Partial<Settings>) {
    // 更新本地状态
    Object.assign(settings, partialSettings)
    
    try {
      // 保存到浏览器存储
      await browser.storage.local.set(partialSettings)
      
      // 应用新设置
      applySettings()
      
      // 发送消息通知后台
      browser.runtime.sendMessage({
        type: 'UPDATE_SETTINGS',
        settings: partialSettings
      })
      
      console.log('设置已更新:', partialSettings)
    } catch (error) {
      console.error('更新设置失败:', error)
    }
  }

  async function resetSettings() {
    // 重置为默认设置
    Object.assign(settings, defaultSettings)
    
    try {
      await browser.storage.local.set(defaultSettings as unknown as Record<string, unknown>)
      applySettings()
      console.log('设置已重置为默认值')
    } catch (error) {
      console.error('重置设置失败:', error)
    }
  }

  return {
    settings,
    isInitialized,
    initializeSettings,
    updateSettings,
    resetSettings
  }
})
