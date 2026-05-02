import { computed, watch } from 'vue'
import { defineStore } from 'pinia'
import { useSettingsStore } from './settings'

export const useThemeStore = defineStore('theme', () => {
  const settingsStore = useSettingsStore()

  // 计算属性：是否为暗色模式
  const isDark = computed(() => {
    if (settingsStore.settings.theme === 'auto') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return settingsStore.settings.theme === 'dark'
  })

  // 计算属性：主题色
  const primaryColor = computed(() => settingsStore.settings.primaryColor)
  
  // 计算属性：字体
  const fontFamily = computed(() => settingsStore.settings.fontFamily)
  
  // 计算属性：显示密度
  const displayDensity = computed(() => settingsStore.settings.displayDensity)

  // 应用主题到页面
  function applyTheme() {
    // 添加/移除暗色模式类名
    if (isDark.value) {
      document.documentElement.classList.add('dark-mode')
      document.documentElement.classList.remove('light-mode')
    } else {
      document.documentElement.classList.add('light-mode')
      document.documentElement.classList.remove('dark-mode')
    }

    // 应用主题色
    document.documentElement.style.setProperty('--primary-color', primaryColor.value)
    
    // 应用字体
    document.documentElement.style.setProperty('--font-family', fontFamily.value)
    
    // 应用显示密度
    applyDensity()
    
    console.log('主题已应用:', isDark.value ? '暗色' : '亮色')
  }

  // 应用显示密度
  function applyDensity() {
    const density = displayDensity.value
    
    // 移除所有密度类
    document.documentElement.classList.remove(
      'density-compact',
      'density-comfortable',
      'density-spacious'
    )
    
    // 添加当前密度类
    document.documentElement.classList.add(`density-${density}`)
    
    // 设置 CSS 变量
    const densityValues = {
      compact: { padding: '8px', gap: '8px', fontSize: '13px' },
      comfortable: { padding: '12px', gap: '12px', fontSize: '14px' },
      spacious: { padding: '16px', gap: '16px', fontSize: '15px' }
    }
    
    const values = densityValues[density]
    document.documentElement.style.setProperty('--density-padding', values.padding)
    document.documentElement.style.setProperty('--density-gap', values.gap)
    document.documentElement.style.setProperty('--density-font-size', values.fontSize)
  }

  // 监听系统主题变化（当设置为 auto 时）
  function setupSystemThemeListener() {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
    
    const handleThemeChange = () => {
      if (settingsStore.settings.theme === 'auto') {
        applyTheme()
      }
    }
    
    mediaQuery.addEventListener('change', handleThemeChange)
    return () => mediaQuery.removeEventListener('change', handleThemeChange)
  }

  // 监听设置变化
  watch(
    () => [
      settingsStore.settings.theme,
      settingsStore.settings.primaryColor,
      settingsStore.settings.fontFamily,
      settingsStore.settings.displayDensity
    ],
    () => {
      applyTheme()
    },
    { deep: true }
  )

  return {
    isDark,
    primaryColor,
    fontFamily,
    displayDensity,
    applyTheme,
    setupSystemThemeListener
  }
})
